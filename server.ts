import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import sqlite3 from "sqlite3";
import session from "express-session";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new sqlite3.Database("epms.db");

// Initialize Database
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS departments (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      grossSalary INTEGER NOT NULL,
      totalDeduction INTEGER NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS employees (
      employeeNumber TEXT PRIMARY KEY,
      firstName TEXT NOT NULL,
      lastName TEXT NOT NULL,
      position TEXT NOT NULL,
      address TEXT NOT NULL,
      telephone TEXT NOT NULL,
      gender TEXT NOT NULL,
      hiredDate TEXT NOT NULL,
      departmentCode TEXT NOT NULL,
      FOREIGN KEY (departmentCode) REFERENCES departments(code)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS salaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeNumber TEXT NOT NULL,
      grossSalary INTEGER NOT NULL,
      totalDeduction INTEGER NOT NULL,
      netSalary INTEGER NOT NULL,
      month TEXT NOT NULL,
      FOREIGN KEY (employeeNumber) REFERENCES employees(employeeNumber)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      username TEXT PRIMARY KEY,
      password TEXT NOT NULL
    )
  `);

  // Seed Departments if empty
  db.get("SELECT COUNT(*) as count FROM departments", (err, row: any) => {
    if (!err && row.count === 0) {
      db.run("INSERT INTO departments (code, name, grossSalary, totalDeduction) VALUES (?, ?, ?, ?)", 
        ["CW", "Carwash", 300000, 20000]);
      db.run("INSERT INTO departments (code, name, grossSalary, totalDeduction) VALUES (?, ?, ?, ?)", 
        ["ST", "Stock", 200000, 5000]);
      db.run("INSERT INTO departments (code, name, grossSalary, totalDeduction) VALUES (?, ?, ?, ?)", 
        ["MC", "Mechanic", 450000, 40000]);
      db.run("INSERT INTO departments (code, name, grossSalary, totalDeduction) VALUES (?, ?, ?, ?)", 
        ["ADMS", "Administration Staff", 600000, 70000]);
    }
  });

  // Seed Admin User if empty
  db.get("SELECT COUNT(*) as count FROM users", (err, row: any) => {
    if (!err && row.count === 0) {
      db.run("INSERT INTO users (username, password) VALUES (?, ?)", "admin", "admin123");
    }
  });
});

async function startServer() {
  const app = express();
  const PORT = 3005;

  app.set("trust proxy", 1); // Get IP from reverse proxy
  app.use(express.json());
  app.use(session({
    secret: process.env.SESSION_SECRET || "smart-park-secret-2026",
    resave: false,
    saveUninitialized: false,
    cookie: { 
      secure: false, 
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  }));

  // Auth Routes
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password], (err, user: any) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      if (user) {
        (req.session as any).userId = user.username;
        res.json({ success: true, user: { username: user.username } });
      } else {
        res.status(401).json({ error: "Invalid credentials" });
      }
    });
  });

  app.post("/api/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/user", (req, res) => {
    if ((req.session as any).userId) {
      res.json({ user: { username: (req.session as any).userId } });
    } else {
      res.status(401).json({ error: "Not authenticated" });
    }
  });

  // Department Routes
  app.get("/api/departments", (req, res) => {
    db.all("SELECT * FROM departments", (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    });
  });

  app.post("/api/departments", (req, res) => {
    const { code, name, grossSalary, totalDeduction } = req.body;
    db.run("INSERT INTO departments (code, name, grossSalary, totalDeduction) VALUES (?, ?, ?, ?)",
      [code, name, grossSalary, totalDeduction], function(err) {
        if (err) {
          return res.status(400).json({ error: err.message });
        }
        res.json({ success: true });
      });
  });

  // Employee Routes
  app.get("/api/employees", (req, res) => {
    const query = `
      SELECT e.*, d.name as departmentName 
      FROM employees e 
      JOIN departments d ON e.departmentCode = d.code
    `;
    db.all(query, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    });
  });

  app.post("/api/employees", (req, res) => {
    const { employeeNumber, firstName, lastName, position, address, telephone, gender, hiredDate, departmentCode } = req.body;
    const query = `
      INSERT INTO employees (employeeNumber, firstName, lastName, position, address, telephone, gender, hiredDate, departmentCode) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    db.run(query, [employeeNumber, firstName, lastName, position, address, telephone, gender, hiredDate, departmentCode], function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ success: true });
    });
  });

  // Salary Routes
  app.get("/api/salaries", (req, res) => {
    const query = `
      SELECT s.*, e.firstName, e.lastName 
      FROM salaries s 
      JOIN employees e ON s.employeeNumber = e.employeeNumber
    `;
    db.all(query, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    });
  });

  app.post("/api/salaries", (req, res) => {
    const { employeeNumber, grossSalary, totalDeduction, netSalary, month } = req.body;
    const query = `
      INSERT INTO salaries (employeeNumber, grossSalary, totalDeduction, netSalary, month) 
      VALUES (?, ?, ?, ?, ?)
    `;
    db.run(query, [employeeNumber, grossSalary, totalDeduction, netSalary, month], function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ success: true });
    });
  });

  app.put("/api/salaries/:id", (req, res) => {
    const { id } = req.params;
    const { grossSalary, totalDeduction, netSalary, month } = req.body;
    const query = `
      UPDATE salaries SET grossSalary = ?, totalDeduction = ?, netSalary = ?, month = ? WHERE id = ?
    `;
    db.run(query, [grossSalary, totalDeduction, netSalary, month, id], function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ success: true });
    });
  });

  app.delete("/api/salaries/:id", (req, res) => {
    const { id } = req.params;
    db.run("DELETE FROM salaries WHERE id = ?", [id], function(err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ success: true });
    });
  });

  // Reports
  app.get("/api/reports", (req, res) => {
    const { month } = req.query;
    let query = `
      SELECT e.firstName, e.lastName, e.position, d.name as departmentName, s.netSalary, s.month
      FROM salaries s
      JOIN employees e ON s.employeeNumber = e.employeeNumber
      JOIN departments d ON e.departmentCode = d.code
    `;
    let params: any[] = [];
    if (month) {
      query += " WHERE s.month = ?";
      params.push(month as string);
    }
    db.all(query, params, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    // SPA fallback for dev: Transform and serve index.html
    app.use("*", async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith("/api")) return next();
      
      try {
        let template = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
