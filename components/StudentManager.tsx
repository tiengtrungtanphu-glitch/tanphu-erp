
import React, { useState } from 'react';
import { Student, ClassSession } from '../types';

interface StudentManagerProps {
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  classes: ClassSession[];
}

const StudentManager: React.FC<StudentManagerProps> = ({ students, setStudents, classes }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('');

  const handleDelete = (id: string) => {
    if (confirm('Xóa học viên này khỏi danh sách?')) {
      setStudents(prev => prev.filter(s => s.id !== id));
    }
  };

  const filtered = students.filter(s => 
    s.name.toLowerCase().includes(filter.toLowerCase()) || 
    s.phone.includes(filter)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Quản lý Học viên</h2>
        <div className="flex w-full sm:w-auto space-x-2">
          <input 
            type="text" 
            placeholder="Tìm theo tên/SĐT..." 
            className="flex-1 sm:w-64 px-4 py-2 rounded-xl bg-white border border-slate-100 text-sm focus:ring-2 focus:ring-red-500 outline-none"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button 
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold shadow hover:bg-red-700"
          >
            + Thêm học viên
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Học viên</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Lớp</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Liên hệ</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-center">Học phí</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-[10px] font-black">
                        {student.name.split(' ').pop()?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{student.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{student.level}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-600 font-medium">
                      {classes.find(c => c.id === student.classId)?.name || 'Chưa gán'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-mono">{student.phone}</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                      student.tuitionStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {student.tuitionStatus === 'Paid' ? 'Hoàn tất' : 'Chưa đóng'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-3">
                    <button className="text-slate-300 hover:text-blue-500">✏️</button>
                    <button onClick={() => handleDelete(student.id)} className="text-slate-300 hover:text-red-500">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-slate-400 font-medium">Không tìm thấy học viên phù hợp</p>
            </div>
          )}
        </div>
      </div>

      {showAdd && (
        <StudentFormModal 
          classes={classes}
          onClose={() => setShowAdd(false)}
          onSave={(s: any) => { setStudents([...students, { ...s, id: 's-' + Date.now() }]); setShowAdd(false); }}
        />
      )}
    </div>
  );
};

const StudentFormModal = ({ onClose, onSave, classes }: any) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    classId: classes[0]?.id || '',
    level: 'Sơ cấp 1',
    tuitionStatus: 'Unpaid',
    registrationDate: new Date().toISOString().split('T')[0]
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
          <h3 className="font-bold">Đăng ký Học viên mới</h3>
          <button onClick={onClose} className="text-xl">&times;</button>
        </div>
        <form className="p-8 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase">Họ và tên</label>
            <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-red-500" type="text" onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase">Số điện thoại</label>
            <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-red-500" type="tel" onChange={e => setFormData({...formData, phone: e.target.value})} />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase">Lớp học</label>
            <select className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-red-500 text-sm" onChange={e => setFormData({...formData, classId: e.target.value})}>
              {classes.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="pt-6 flex space-x-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-slate-500 bg-slate-100 rounded-xl">Hủy</button>
            <button type="submit" className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl shadow-lg hover:bg-red-700">Đăng ký ngay</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentManager;
