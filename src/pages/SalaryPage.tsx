import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { Salary, Employee, Department } from '../types';
import { Plus, Wallet, Pencil, Trash2, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function SalaryPage() {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    employeeNumber: '',
    grossSalary: 0,
    totalDeduction: 0,
    netSalary: 0,
    month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
  });

  const fetchData = async () => {
    try {
      const [salRes, empRes, deptRes] = await Promise.all([
        api.get('/salaries'),
        api.get('/employees'),
        api.get('/departments')
      ]);
      setSalaries(salRes.data);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEmployeeChange = (empNo: string) => {
    const emp = employees.find(e => e.employeeNumber === empNo);
    if (emp) {
      const dept = departments.find(d => d.code === emp.departmentCode);
      if (dept) {
        const gross = dept.grossSalary;
        const ded = dept.totalDeduction;
        setFormData({
          ...formData,
          employeeNumber: empNo,
          grossSalary: gross,
          totalDeduction: ded,
          netSalary: gross - ded
        });
      }
    } else {
      setFormData({ ...formData, employeeNumber: empNo });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/salaries/${editingId}`, formData);
      } else {
        await api.post('/salaries', formData);
      }
      resetForm();
      fetchData();
    } catch (err) {
      alert('Failed to save salary record');
    }
  };

  const handleEdit = (sal: Salary) => {
    setEditingId(sal.id);
    setFormData({
      employeeNumber: sal.employeeNumber,
      grossSalary: sal.grossSalary,
      totalDeduction: sal.totalDeduction,
      netSalary: sal.netSalary,
      month: sal.month
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this payroll record?')) {
      try {
        await api.delete(`/salaries/${id}`);
        fetchData();
      } catch (err) {
        alert('Failed to delete');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      employeeNumber: '',
      grossSalary: 0,
      totalDeduction: 0,
      netSalary: 0,
      month: new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Payroll Processing</h2>
          <p className="text-slate-500 mt-1">Generate and manage monthly salary records.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {editingId ? 'Edit Record' : 'Process New Salary'}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white p-8 rounded-xl border border-slate-200 shadow-xl relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600" />
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Employee</label>
                  <select
                    required
                    disabled={!!editingId}
                    value={formData.employeeNumber}
                    onChange={e => handleEmployeeChange(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm disabled:opacity-50 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Select Employee</option>
                    {employees.map(e => (
                      <option key={e.employeeNumber} value={e.employeeNumber}>
                        {e.firstName} {e.lastName} ({e.employeeNumber})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Month</label>
                  <input
                    required
                    type="text"
                    value={formData.month}
                    onChange={e => setFormData({ ...formData, month: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g. October 2025"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Gross Salary</label>
                  <input
                    required
                    type="number"
                    value={formData.grossSalary}
                    onChange={e => {
                      const val = parseInt(e.target.value) || 0;
                      setFormData({ ...formData, grossSalary: val, netSalary: val - formData.totalDeduction });
                    }}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Deduction</label>
                  <input
                    required
                    type="number"
                    value={formData.totalDeduction}
                    onChange={e => {
                      const val = parseInt(e.target.value) || 0;
                      setFormData({ ...formData, totalDeduction: val, netSalary: formData.grossSalary - val });
                    }}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 lg:col-span-1">
                  <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">Net Salary</p>
                  <p className="text-2xl font-black text-indigo-900">RWF {formData.netSalary.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 font-medium">
                <button type="button" onClick={resetForm} className="px-6 py-2 text-slate-600 hover:bg-slate-50 rounded-md transition text-sm">Cancel</button>
                <button type="submit" className="px-10 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition text-sm shadow-lg shadow-indigo-500/20">
                  {editingId ? 'Update Record' : 'Save Payroll'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
        <div className="p-4 border-b border-slate-100 bg-white flex justify-between items-center z-10">
          <h3 className="font-semibold text-slate-700">Processed Payroll Records</h3>
          <span className="bg-slate-100 text-slate-500 text-[10px] uppercase tracking-widest px-2 py-1 rounded font-bold">
            {salaries.length} Records
          </span>
        </div>
        <div className="overflow-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider sticky top-0">
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3 font-semibold">Employee</th>
                <th className="px-6 py-3 font-semibold">Month</th>
                <th className="px-6 py-3 font-semibold text-right">Gross</th>
                <th className="px-6 py-3 font-semibold text-right">Deductions</th>
                <th className="px-6 py-3 font-semibold text-right font-bold">Net Salary</th>
                <th className="px-6 py-3 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-600 divide-y divide-slate-50">
              {salaries.map((sal) => (
                <tr key={sal.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{sal.firstName} {sal.lastName}</div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">{sal.employeeNumber}</div>
                  </td>
                  <td className="px-6 py-4">{sal.month}</td>
                  <td className="px-6 py-4 text-right">RWF {sal.grossSalary.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-rose-500">- RWF {sal.totalDeduction.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-bold text-slate-900">RWF {sal.netSalary.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleEdit(sal)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(sal.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-md transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {salaries.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 italic">
                    <div className="flex flex-col items-center gap-2 opacity-30">
                      <Wallet className="w-8 h-8" />
                      <p>No salary records processed for this period.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
