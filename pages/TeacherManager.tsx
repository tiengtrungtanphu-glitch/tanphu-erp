
import React, { useState, useRef } from 'react';
import { useStore } from '../store';
import { Teacher, ClassSession, Student } from '../types';
import { 
  Search, Plus, Edit, Trash2, DollarSign, BookOpen, Clock, X, CheckCircle, 
  Camera, ArrowLeft, Users, Calendar, MapPin
} from 'lucide-react';

const TeacherManager: React.FC = () => {
  const { teachers, classes, attendance, students, transactions, addTeacher, updateTeacher, deleteTeacher } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [viewDetailId, setViewDetailId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const calculateDetailedSalary = (teacherId: string) => {
    const teacherClasses = classes.filter(c => c.teacherId === teacherId);
    let totalTeachingPay = 0;
    const classDetails: any[] = [];

    teacherClasses.forEach(cls => {
      const clsStudents = students.filter(s => s.classId === cls.id);
      const income = transactions
        .filter(t => t.classId === cls.id && t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      // Tính số buổi đã dạy (attended)
      const teacherSessions = attendance.filter(a => a.classId === cls.id && a.teacherId === teacherId && a.status === 'attended');
      const payAmount = teacherSessions.length * (cls.teacherRate || 150000); // Mặc định 150k nếu không có rate
      totalTeachingPay += payAmount;

      classDetails.push({ 
        ...cls, 
        studentCount: clsStudents.length, 
        totalIncome: income,
        students: clsStudents,
        sessionsTaught: teacherSessions.length,
        earnedFromClass: payAmount
      });
    });

    const teacher = teachers.find(t => t.id === teacherId);
    const finalTotal = (teacher?.baseSalary || 0) + totalTeachingPay + (teacher?.bonus || 0);

    return { totalTeachingPay, finalTotal, classDetails };
  };

  const activeDetailTeacher = teachers.find(t => t.id === viewDetailId);

  if (viewDetailId && activeDetailTeacher) {
    const { finalTotal, classDetails } = calculateDetailedSalary(activeDetailTeacher.id);

    return (
      <div className="space-y-8 animate-in slide-in-from-right duration-500">
        <button 
          onClick={() => setViewDetailId(null)}
          className="flex items-center gap-2 text-slate-500 font-bold hover:text-red-600 transition-colors"
        >
          <ArrowLeft size={20} /> Quay lại danh sách giáo viên
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col items-center">
              <div className="relative group">
                <div className="w-32 h-32 rounded-[2.5rem] bg-red-600 overflow-hidden shadow-2xl">
                  {activeDetailTeacher.avatar ? (
                    <img src={activeDetailTeacher.avatar} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-black text-white">
                      {activeDetailTeacher.name.charAt(0)}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 p-2 bg-white rounded-xl shadow-lg text-slate-600 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera size={18} />
                </button>
              </div>
              <h3 className="mt-6 text-2xl font-black text-slate-800">{activeDetailTeacher.name}</h3>
              <p className="text-sm font-bold text-red-600 uppercase tracking-widest">{activeDetailTeacher.code} - {activeDetailTeacher.level}</p>
              
              <div className="mt-8 w-full space-y-4 pt-8 border-t border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Lương dự tính (Tháng):</span>
                  <span className="text-2xl font-black text-green-600">{finalTotal.toLocaleString()}đ</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Lương cứng:</span>
                    <span className="text-slate-800 font-black">{activeDetailTeacher.baseSalary.toLocaleString()}đ</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400 font-bold">Thưởng/Phụ cấp:</span>
                    <span className="text-slate-800 font-black">{activeDetailTeacher.bonus.toLocaleString()}đ</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Classes Content */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">Chi tiết buổi dạy & Lương từ lớp</h3>
            {classDetails.map(cls => (
              <div key={cls.id} className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-lg font-black text-slate-800">{cls.code} - {cls.name}</h4>
                    <div className="flex gap-4 mt-2">
                      <DetailLabel icon={Calendar} text={`${cls.sessionsTaught} buổi đã dạy`} />
                      <DetailLabel icon={DollarSign} text={`${cls.teacherRate.toLocaleString()}đ / buổi`} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Lương từ lớp này</p>
                    <p className="text-xl font-black text-blue-600">{cls.earnedFromClass.toLocaleString()}đ</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl">
                   <p className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Thông tin lớp:</p>
                   <div className="grid grid-cols-2 gap-4 text-xs font-medium">
                      <div className="flex justify-between border-b pb-1"><span>Học viên:</span><span className="font-bold">{cls.studentCount} người</span></div>
                      <div className="flex justify-between border-b pb-1"><span>Lịch dạy:</span><span className="font-bold">{cls.days.join(', ')}</span></div>
                   </div>
                </div>
              </div>
            ))}
            {classDetails.length === 0 && (
              <div className="py-20 text-center text-slate-400 italic">Giáo viên này chưa được phân công lớp nào.</div>
            )}
          </div>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
              updateTeacher({ ...activeDetailTeacher, avatar: reader.result as string });
            };
            reader.readAsDataURL(file);
          }
        }} />
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const teacherData: Teacher = {
      id: selectedTeacher?.id || Date.now().toString(),
      name: formData.get('name') as string,
      code: formData.get('code') as string || `GV${Math.floor(100 + Math.random() * 900)}`,
      level: formData.get('level') as string,
      bankAccount: formData.get('bankAccount') as string,
      bankName: formData.get('bankName') as string,
      baseSalary: Number(formData.get('baseSalary')),
      bonus: Number(formData.get('bonus')),
      status: 'Active',
      paymentStatus: 'Unpaid',
      rates: selectedTeacher?.rates || { basic: 150000, communication: 180000, hsk: 250000 },
      teachingHours: selectedTeacher?.teachingHours || { basic: 0, communication: 0, hsk: 0 }
    };

    if (selectedTeacher) updateTeacher(teacherData);
    else addTeacher(teacherData);
    
    setIsModalOpen(false);
    setSelectedTeacher(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm kiếm giáo viên..." 
            className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none font-bold"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setSelectedTeacher(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-red-900/20 hover:bg-red-700 transition-all"
        >
          <Plus size={18} /> Thêm giáo viên
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTeachers.map(teacher => {
          const { finalTotal } = calculateDetailedSalary(teacher.id);
          const teacherClasses = classes.filter(c => c.teacherId === teacher.id);
          
          return (
            <div key={teacher.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col group transition-all hover:shadow-xl hover:-translate-y-1">
              <div className="p-8 flex flex-col items-center">
                <div className="relative mb-6">
                  <div className="w-24 h-24 rounded-[2rem] bg-slate-100 overflow-hidden shadow-inner flex items-center justify-center">
                    {teacher.avatar ? (
                      <img src={teacher.avatar} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-black text-slate-300">{teacher.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-white rounded-full"></div>
                </div>
                <h3 className="font-black text-slate-800 text-xl text-center leading-tight">{teacher.name}</h3>
                <p className="text-[10px] font-bold text-red-600 uppercase tracking-[0.2em] mt-2 italic">{teacher.code}</p>
                
                <div className="w-full grid grid-cols-2 gap-4 mt-8 py-6 border-y border-slate-100">
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Số lớp</p>
                    <p className="font-black text-slate-800">{teacherClasses.length}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Lương tháng</p>
                    <p className="font-black text-green-600">{finalTotal.toLocaleString()}đ</p>
                  </div>
                </div>

                <div className="w-full flex gap-2 mt-6">
                  <button 
                    onClick={() => setViewDetailId(teacher.id)}
                    className="flex-1 py-3 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all"
                  >
                    Hồ sơ & Lương
                  </button>
                  <button 
                    onClick={() => { setSelectedTeacher(teacher); setIsModalOpen(true); }}
                    className="p-3 bg-slate-100 text-slate-500 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all"
                  >
                    <Edit size={18} />
                  </button>
                  <button 
                    onClick={() => deleteTeacher(teacher.id)}
                    className="p-3 bg-slate-100 text-slate-500 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in zoom-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 uppercase italic tracking-tighter">{selectedTeacher ? 'Cập nhật giáo viên' : 'Đăng ký giáo viên'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-600"><X/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 font-bold">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Họ và tên</label>
                <input name="name" defaultValue={selectedTeacher?.name} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-red-500" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Trình độ giảng dạy</label>
                <input name="level" defaultValue={selectedTeacher?.level} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Ngân hàng</label>
                <input name="bankName" defaultValue={selectedTeacher?.bankName} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Số tài khoản</label>
                <input name="bankAccount" defaultValue={selectedTeacher?.bankAccount} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Lương cứng cơ sở</label>
                <input name="baseSalary" type="number" defaultValue={selectedTeacher?.baseSalary} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-red-500 font-black text-green-600" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Thưởng / Phụ cấp</label>
                <input name="bonus" type="number" defaultValue={selectedTeacher?.bonus} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-red-500 font-black text-blue-600" />
              </div>
              <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 text-slate-500 uppercase font-black">Hủy</button>
                <button type="submit" className="px-10 py-3 bg-red-600 text-white rounded-xl font-black uppercase tracking-widest shadow-xl hover:bg-red-700">Lưu dữ liệu giáo viên</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const DetailLabel = ({ icon: Icon, text }: any) => (
  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
    <Icon size={14} className="text-red-500" /> {text}
  </div>
);

export default TeacherManager;
