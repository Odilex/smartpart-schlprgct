import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { ReportItem } from '../types';
import { FileBarChart, Printer, Download, Search, FileText } from 'lucide-react';
import { motion } from 'motion/react';

export default function ReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [month, setMonth] = useState('');

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports', { params: { month } });
      setReports(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [month]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Financial Reports</h2>
          <p className="text-slate-500 mt-1">Generate and export official payroll documentation.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition shadow-sm">
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 print:hidden">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by month (e.g. October 2025)"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <p className="text-xs text-slate-400 font-medium">Filtering by month will live-update the table below.</p>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden print:border-none print:shadow-none"
      >
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
              <FileBarChart className="w-6 h-6 text-slate-900" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Monthly Employee Payroll</h3>
              <p className="text-sm text-slate-500 mt-0.5">{month || 'All Recorded Months'}</p>
            </div>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidential Document</p>
            <p className="text-xs text-slate-600 mt-1">SmartPark Ltd, Rubavu District</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <tr className="border-b border-slate-100">
                <th className="px-8 py-4">Employee Name</th>
                <th className="px-8 py-4">Position</th>
                <th className="px-8 py-4">Department</th>
                <th className="px-8 py-4 text-right font-bold">Net Salary</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-600 divide-y divide-slate-100">
              {reports.map((item, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 font-bold text-slate-900">
                    {item.firstName} {item.lastName}
                  </td>
                  <td className="px-8 py-5">
                    <span className="bg-slate-100 px-2 py-1 rounded text-xs text-slate-700">{item.position}</span>
                  </td>
                  <td className="px-8 py-5">
                    {item.departmentName}
                  </td>
                  <td className="px-8 py-5 font-mono font-bold text-right text-slate-900 border-l border-slate-50">
                    RWF {item.netSalary.toLocaleString()}
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-400 italic">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <FileText className="w-12 h-12" />
                      <p>No payroll data found for the selected criteria.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
            {reports.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50 font-bold border-t-2 border-slate-100">
                  <td colSpan={3} className="px-8 py-6 text-sm text-slate-800 text-right uppercase tracking-wider">Total Net Distribution</td>
                  <td className="px-8 py-6 text-lg font-mono text-slate-900 text-right">
                    RWF {reports.reduce((acc, curr) => acc + curr.netSalary, 0).toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 hidden print:block transition-all">
          <div className="flex justify-between items-end">
            <div className="space-y-12">
              <p className="text-xs text-slate-500">Human Resources Signature</p>
              <div className="w-48 border-b border-slate-400" />
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500 italic">Generated on {new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
