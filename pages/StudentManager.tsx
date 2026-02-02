
import React, { useState } from 'react';
import { useStore } from '../store';
import { Student } from '../types';
import { Search, Plus, Filter, MoreVertical, Edit, Trash, CreditCard, History, X } from 'lucide-react';

const StudentManager: React.FC = () => {
  const { students, classes, addStudent, deleteStudent, updateStudent } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.phone.includes(searchTerm)
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    // Fix: Added missing required paymentHistory property to comply with the Student type definition.
    const studentData: Student = {
      id: selectedStudent?.id || Date.now().toString(),
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      email: formData.get('email') as string,
      classId: formData.get('classId') as string,
      joinDate: formData.get('joinDate') as string,
      status: 'active',
      sessionsAttended: 0,
      totalSessions: 24,
      isVip: formData.get('isVip') === 'on',
      tuitionHistory: selectedStudent?.tuitionHistory || [],
      paymentHistory: selectedStudent?.paymentHistory || [],
    };

    if (selectedStudent) updateStudent(studentData);
    else addStudent(studentData);
    
    setIsModalOpen(false);
    setSelectedStudent(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo tên hoặc số điện thoại..." 
            className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl border border-slate-200 focus:ring-2 focus:ring-red-500 focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-2xl text-slate-600 font-bold hover:bg-slate-50">
            <Filter size={18} /> Lọc
          </button>
          <button 
            onClick={() => { setSelectedStudent(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-900/20 hover:bg-red-700 active:scale-95 transition-all"
          >
            <Plus size={18} /> Thêm học viên
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Học viên</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Lớp</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Tiến độ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${student.isVip ? 'bg-orange-500 ring-4 ring-orange-100' : 'bg-slate-400'}`}>
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{student.name}</p>
                        <p className="text-xs text-slate-500 font-medium">{student.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">
                      {classes.find(c => c.id === student.classId)?.code || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-600 rounded-full" 
                          style={{width: `${((student.sessionsAttended || 0) / (student.totalSessions || 24)) * 100}%`}}
                        ></div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">{student.sessionsAttended || 0}/{student.totalSessions || 24} buổi</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      student.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {student.status === 'active' ? 'Đang học' : 'Nghỉ'}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setSelectedStudent(student); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={18}/></button>
                      <button onClick={() => deleteStudent(student.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash size={18}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredStudents.length === 0 && (
            <div className="py-20 text-center text-slate-400 italic">Chưa có học viên nào...</div>
          )}
        </div>
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800">{selectedStudent ? 'Sửa học viên' : 'Thêm học viên mới'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-600"><X/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Họ và tên</label>
                <input name="name" defaultValue={selectedStudent?.name} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Số điện thoại</label>
                <input name="phone" defaultValue={selectedStudent?.phone} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Lớp học</label>
                <select name="classId" defaultValue={selectedStudent?.classId} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none">
                  {classes.map(c => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ngày nhập học</label>
                <input name="joinDate" type="date" defaultValue={selectedStudent?.joinDate || new Date().toISOString().split('T')[0]} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
              <div className="flex items-center gap-3 md:col-span-2">
                <input name="isVip" type="checkbox" defaultChecked={selectedStudent?.isVip} id="vipCheck" className="w-5 h-5 rounded accent-red-600" />
                <label htmlFor="vipCheck" className="text-sm font-bold text-slate-700">Thẻ VIP / Khách hàng ưu tiên</label>
              </div>
              <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                <button type="button" onClick={() => { setIsModalOpen(false); }} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800">Hủy</button>
                <button type="submit" className="px-8 py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-900/20 hover:bg-red-700">Lưu thay đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManager;
