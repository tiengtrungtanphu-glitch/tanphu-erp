
import React, { useState } from 'react';
import { Teacher } from '../types';

interface TeacherManagerProps {
  teachers: Teacher[];
  setTeachers: React.Dispatch<React.SetStateAction<Teacher[]>>;
}

const TeacherManager: React.FC<TeacherManagerProps> = ({ teachers, setTeachers }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa giáo viên này?')) {
      setTeachers(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleSalaryUpdate = (id: string, field: string, value: number) => {
    setTeachers(prev => prev.map(t => {
      if (t.id === id) {
        if (field === 'basic' || field === 'communication' || field === 'hsk') {
          return { ...t, teachingHours: { ...t.teachingHours, [field]: value } };
        }
        return { ...t, [field]: value };
      }
      return t;
    }));
  };

  const calculateTotal = (t: Teacher) => {
    const hoursPay = 
      (t.teachingHours.basic * t.rates.basic) + 
      (t.teachingHours.communication * t.rates.communication) + 
      (t.teachingHours.hsk * t.rates.hsk);
    return t.baseSalary + hoursPay + t.bonus;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Đội ngũ Giáo viên & Lương</h2>
        <button 
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold shadow-lg hover:bg-red-700 active:scale-95 transition-all"
        >
          + Thêm Giáo viên
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {teachers.map(teacher => (
          <div key={teacher.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col sm:flex-row">
            <div className="sm:w-1/3 bg-slate-50 p-6 flex flex-col items-center justify-center border-r border-slate-100">
              <div className="w-20 h-20 rounded-full bg-red-500 text-white flex items-center justify-center text-3xl font-bold shadow-lg mb-4">
                {teacher.name.charAt(0)}
              </div>
              <h3 className="font-bold text-slate-900 text-center">{teacher.name}</h3>
              <p className="text-xs text-red-600 font-bold mb-4">{teacher.code}</p>
              <div className="w-full space-y-2 pt-4 border-t border-slate-200">
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>NGÂN HÀNG:</span>
                  <span className="font-bold">{teacher.bankName}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>STK:</span>
                  <span className="font-bold">{teacher.bankAccount}</span>
                </div>
              </div>
            </div>

            <div className="flex-1 p-6">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Chi tiết lương tháng này</span>
                <button onClick={() => handleDelete(teacher.id)} className="text-slate-300 hover:text-red-500">🗑️</button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <SalaryInput label="Cơ bản (h)" value={teacher.teachingHours.basic} onChange={(v) => handleSalaryUpdate(teacher.id, 'basic', v)} />
                  <SalaryInput label="GT (h)" value={teacher.teachingHours.communication} onChange={(v) => handleSalaryUpdate(teacher.id, 'communication', v)} />
                  <SalaryInput label="HSK (h)" value={teacher.teachingHours.hsk} onChange={(v) => handleSalaryUpdate(teacher.id, 'hsk', v)} />
                </div>
                
                <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                  <span className="text-xs font-bold text-slate-500 uppercase">Thưởng/Phụ cấp:</span>
                  <input 
                    type="number" 
                    value={teacher.bonus} 
                    onChange={(e) => handleSalaryUpdate(teacher.id, 'bonus', parseInt(e.target.value) || 0)}
                    className="w-24 text-right bg-slate-50 rounded border-none text-sm font-bold text-green-600 focus:ring-0"
                  />
                </div>

                <div className="bg-slate-900 rounded-xl p-4 flex justify-between items-center text-white">
                  <span className="text-xs font-bold opacity-60">TỔNG CỘNG:</span>
                  <span className="text-xl font-black">{calculateTotal(teacher).toLocaleString()}đ</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <TeacherFormModal 
          onClose={() => setShowAdd(false)} 
          onSave={(t) => { setTeachers([...teachers, { ...t, id: Date.now().toString() }]); setShowAdd(false); }} 
        />
      )}
    </div>
  );
};

const SalaryInput = ({ label, value, onChange }: any) => (
  <div className="bg-slate-50 p-2 rounded-lg text-center">
    <p className="text-[10px] font-bold text-slate-400 mb-1 uppercase">{label}</p>
    <input 
      type="number" 
      value={value} 
      onChange={(e) => onChange(parseInt(e.target.value) || 0)}
      className="w-full bg-transparent text-center border-none text-sm font-black focus:ring-0 p-0"
    />
  </div>
);

const TeacherFormModal = ({ onClose, onSave }: any) => {
  const [formData, setFormData] = useState({
    code: 'GV' + Math.floor(100 + Math.random() * 900),
    name: '',
    bankAccount: '',
    bankName: '',
    baseSalary: 4000000,
    rates: { basic: 150000, communication: 180000, hsk: 250000 },
    teachingHours: { basic: 0, communication: 0, hsk: 0 },
    bonus: 0,
    status: 'Active',
    level: 'HSK 5',
    paymentStatus: 'Unpaid'
  });

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in duration-300">
        <div className="p-6 bg-red-600 text-white flex justify-between items-center">
          <h3 className="font-bold text-lg">Thêm Giáo viên mới</h3>
          <button onClick={onClose} className="text-2xl leading-none">&times;</button>
        </div>
        <form className="p-8 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Họ và tên</label>
              <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-red-500" type="text" onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Cấp độ</label>
              <select className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-red-500 text-sm" onChange={e => setFormData({...formData, level: e.target.value})}>
                <option>HSK 5</option>
                <option>HSK 6</option>
                <option>Bản xứ</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Tên Ngân hàng</label>
              <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-red-500" type="text" onChange={e => setFormData({...formData, bankName: e.target.value})} />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase">Số tài khoản</label>
              <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-red-500" type="text" onChange={e => setFormData({...formData, bankAccount: e.target.value})} />
            </div>
          </div>
          <div className="pt-6 flex space-x-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-slate-500 bg-slate-100 rounded-xl">Hủy</button>
            <button type="submit" className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl shadow-lg hover:bg-red-700">Lưu thông tin</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherManager;
