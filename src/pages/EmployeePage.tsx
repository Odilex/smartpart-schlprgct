import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { Employee, Department } from '../types';
import { Plus, UserPlus, Phone, MapPin, Briefcase } from 'lucide-react';
import { motion } from 'motion/react';

export default function EmployeePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employeeNumber: '',
    firstName: '',
    lastName: '',
    position: '',
    address: '',
    telephone: '',
    gender: 'Male',
    hiredDate: new Date().toISOString().split('T')[0],
    departmentCode: ''
  });

  const fetchData = async () => {
    try {
      const [empRes, deptRes] = await Promise.all([
        api.get('/employees'),
        api.get('/departments')
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/employees', formData);
      setFormData({
        employeeNumber: '',
        firstName: '',
        lastName: '',
        position: '',
        address: '',
        telephone: '',
        gender: 'Male',
        hiredDate: new Date().toISOString().split('T')[0],
        departmentCode: ''
      });
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert('Failed to save employee');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Employees</h2>
          <p className="text-slate-500 mt-1">Register and manage company personnel details.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-xl border border-slate-200 shadow-lg"
        >
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Identification</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Employee Number</label>
                <input required type="text" value={formData.employeeNumber} onChange={e => setFormData({ ...formData, employeeNumber: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="SP-001" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">First Name</label>
                  <input required type="text" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-2">Last Name</label>
                  <input required type="text" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Gender</label>
                <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Assignment</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Position</label>
                <input required type="text" value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Junior Developer" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Department</label>
                <select required value={formData.departmentCode} onChange={e => setFormData({ ...formData, departmentCode: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select Department</option>
                  {departments.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Hired Date</label>
                <input required type="date" value={formData.hiredDate} onChange={e => setFormData({ ...formData, hiredDate: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-sm text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Contact</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Telephone</label>
                <input required type="text" value={formData.telephone} onChange={e => setFormData({ ...formData, telephone: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm outline-none focus:ring-2 focus:ring-indigo-500" placeholder="+250..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-2">Address</label>
                <textarea required value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-md text-sm h-[98px] outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Street name, City..." />
              </div>
            </div>

            <div className="lg:col-span-3 flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-md transition">Cancel</button>
              <button type="submit" className="px-10 py-2 bg-indigo-600 text-white text-sm font-bold rounded-md hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/20">Save Employee</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {employees.map((emp) => (
          <motion.div
            key={emp.employeeNumber}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
          >
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-700 font-bold text-lg">
                  {emp.firstName[0]}{emp.lastName[0]}
                </div>
                <span className="text-[10px] font-bold bg-slate-50 text-slate-400 px-2 py-1 rounded-md border border-slate-100">{emp.employeeNumber}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{emp.firstName} {emp.lastName}</h3>
              <p className="text-slate-500 text-sm flex items-center gap-2 mt-1">
                <Briefcase className="w-3 h-3 text-slate-400" /> {emp.position}
              </p>
              
              <div className="mt-4 space-y-2">
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Phone className="w-3 h-3 text-slate-400" /> {emp.telephone}
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <MapPin className="w-3 h-3 text-slate-400" /> {emp.address}
                </div>
                <div className="flex items-center gap-3 text-sm text-indigo-700 font-semibold text-xs mt-3 px-2 py-1 bg-indigo-50 rounded-md border border-indigo-100 w-fit">
                  {emp.departmentName}
                </div>
              </div>
            </div>
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              <span>Hired: {emp.hiredDate}</span>
              <span>{emp.gender}</span>
            </div>
          </motion.div>
        ))}
        {employees.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-neutral-200 text-neutral-400">
            <UserPlus className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No employees registered yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
