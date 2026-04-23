export interface Department {
  code: string;
  name: string;
  grossSalary: number;
  totalDeduction: number;
}

export interface Employee {
  employeeNumber: string;
  firstName: string;
  lastName: string;
  position: string;
  address: string;
  telephone: string;
  gender: string;
  hiredDate: string;
  departmentCode: string;
  departmentName?: string;
}

export interface Salary {
  id: number;
  employeeNumber: string;
  firstName?: string;
  lastName?: string;
  grossSalary: number;
  totalDeduction: number;
  netSalary: number;
  month: string;
}

export interface ReportItem {
  firstName: string;
  lastName: string;
  position: string;
  departmentName: string;
  netSalary: number;
  month: string;
}

export interface User {
  username: string;
}
