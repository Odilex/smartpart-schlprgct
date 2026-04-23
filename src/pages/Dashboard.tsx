import React, { useEffect, useState } from 'react';
import { Users, Building2, Wallet, TrendingUp } from 'lucide-react';
import api from '../lib/api';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [stats, setStats] = useState({
    employees: 0,
    departments: 0,
    totalPayroll: 0,
    avgSalary: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, deptRes, salRes] = await Promise.all([
          api.get('/employees'),
          api.get('/departments'),
          api.get('/salaries')
        ]);
        
        const totalPayroll = salRes.data.reduce((acc: number, curr: any) => acc + curr.netSalary, 0);
        
        setStats({
          employees: empRes.data.length,
          departments: deptRes.data.length,
          totalPayroll,
          avgSalary: empRes.data.length > 0 ? totalPayroll / empRes.data.length : 0
        });
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      }
    };
    fetchData();
  }, []);

  const cards = [
    { label: 'Total Employees', value: stats.employees, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Departments', value: stats.departments, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Total Payroll', value: `RWF ${stats.totalPayroll.toLocaleString()}`, icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Avg. Net Salary', value: `RWF ${Math.round(stats.avgSalary).toLocaleString()}`, icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Overview</h2>
        <p className="text-slate-500 mt-1">Welcome back to SmartPark Payroll Management.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.label}</p>
            <h3 className={cn(
              "text-2xl font-bold mt-1",
              card.label === 'Net Payout' ? 'text-indigo-600' : 'text-slate-800'
            )}>
              {card.value}
            </h3>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[460px]">
        <div className="p-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-700">Recent Activity</h3>
        </div>
        <div className="flex-1 overflow-auto flex items-center justify-center text-slate-400">
          <p>No recent activity tracked yet.</p>
        </div>
      </div>
    </div>
  );
}
