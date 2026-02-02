
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { ClassSession, Student, Transaction } from '../types';
import { useTuitionStore } from '../tuitionStore';
import { 
  Search, Plus, Edit, Trash, BookOpen, Clock, MapPin, 
  User, X, Home, Users, DollarSign, ChevronRight, ArrowLeft, Calendar,
  CheckCircle2, AlertTriangle, AlertCircle
} from 'lucide-react';
import { differenceInDays, isBefore } from 'date-fns';

const ClassManager: React.FC = () => {
  const { classes, teachers, students, transactions, addClass, updateClass, deleteClass, setActiveTab } = useStore();
  const { tuitionRecords } = useTuitionStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassSession | null>(null);
  const [viewDetailId, setViewDetailId] = useState<string | null>(null);

  const getClassStats = (classId: string) => {
    const classStudents = students.filter(s => s.classId === classId);
    const classIncome = transactions
      .filter(t => t.classId === classId && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    return { studentCount: classStudents.length, totalIncome: classIncome };
  };

  const filteredClasses = classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.code && c.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getTuitionStatusColor = (nextDueDate: string) => {
    const today = new Date();
    const due = new Date(nextDueDate);
    const diff = differenceInDays(due, today);

    if (isBefore(due, today)) return 'red'; // Quá hạn
    if (diff <= 7) return 'yellow'; // Sắp hạn
    return 'green'; // Đã đóng
  };

  const handleEditClick = (e: React.MouseEvent, cls: ClassSession) => {
    e.stopPropagation();
    setSelectedClass(cls);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const classData: ClassSession = {
      id: selectedClass?.id || Date.now().toString(),
      code: formData.get('code') as string,
      name: formData.get('name') as string,
      type: formData.get('type') as any,
      tuitionFee: Number(formData.get('tuitionFee')),
      teacherRate: Number(formData.get('teacherRate')),
      startTime: formData.get('startTime') as string,
      endTime: formData.get('endTime') as string,
      days: (formData.get('days') as string).split(',').map(d => d.trim()),
      room: formData.get('roomNumber') as string,
      location: formData.get('location') as string,
      totalSessions: Number(formData.get('totalSessions')),
      teacherId: formData.get('teacherId') as string,
      isActive: true,
    };

    if (selectedClass) updateClass(classData);
    else addClass(classData);
    
    setIsModalOpen(false);
    setSelectedClass(null);
  };

  if (viewDetailId) {
    const currentClass = classes.find(c => c.id === viewDetailId);
    const classStudents = students.filter(s => s.classId === viewDetailId);
    const teacher = teachers.find(t => t.id === currentClass?.teacherId);
    const stats = getClassStats(viewDetailId);

    if (!currentClass) return null;

    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300">
        <button onClick={() => setViewDetailId(null)} className="flex items-center gap-2 text-slate-500 font-bold hover:text-red-600">
          <ArrowLeft size={20} /> Quay lại danh sách lớp
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cột trái: Thông tin lớp */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-black text-slate-800 tracking-tight">{currentClass.name}</h2>
                  <p className="text-red-600 font-bold flex items-center gap-2 mt-2">
                    <MapPin size={16}/> {currentClass.location} • {currentClass.room}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Doanh thu lớp (Tổng thu)</p>
                  <p className="text-2xl font-black text-green-600">{stats.totalIncome.toLocaleString()}đ</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Giáo viên</p>
                  <p className="font-bold text-slate-800">{teacher?.name}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Lịch học</p>
                  <p className="font-bold text-slate-800">{currentClass.days.join(', ')}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Giờ học</p>
                  <p className="font-bold text-slate-800">{currentClass.startTime} - {currentClass.endTime}</p>
                </div>
              </div>

              {/* Thay thế Roadmap bằng Danh sách học viên chi tiết */}
              <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2 italic">
                <Users className="text-red-600" /> Danh sách học viên trong lớp
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      <th className="pb-4">Học viên</th>
                      <th className="pb-4">Hạn đóng phí</th>
                      <th className="pb-4">Trạng thái</th>
                      <th className="pb-4">Tiến độ</th>
                      <th className="pb-4 text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {classStudents.map(s => {
                      // Tìm bản ghi học phí mới nhất
                      const tr = tuitionRecords.filter(r => r.studentId === s.id).sort((a,b) => new Date(b.paidDate).getTime() - new Date(a.paidDate).getTime())[0];
                      const nextDueDate = tr?.nextDueDate || s.payment?.nextDueDate || 'Chưa cập nhật';
                      const color = nextDueDate !== 'Chưa cập nhật' ? getTuitionStatusColor(nextDueDate) : 'slate';
                      
                      const statusStyles = {
                        red: 'bg-red-100 text-red-700 border-red-200',
                        yellow: 'bg-yellow-100 text-yellow-700 border-yellow-200',
                        green: 'bg-green-100 text-green-700 border-green-200',
                        slate: 'bg-slate-100 text-slate-500 border-slate-200'
                      };

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4">
                            <p className="font-bold text-slate-800">{s.name}</p>
                            <p className="text-[10px] text-slate-400">{s.phone}</p>
                          </td>
                          <td className="py-4 font-bold text-slate-600 text-sm">
                            {nextDueDate}
                          </td>
                          <td className="py-4">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border flex items-center gap-1 w-fit ${statusStyles[color as keyof typeof statusStyles]}`}>
                              {color === 'red' && <AlertCircle size={10}/>}
                              {color === 'yellow' && <AlertTriangle size={10}/>}
                              {color === 'green' && <CheckCircle2 size={10}/>}
                              {color === 'red' ? 'Quá hạn' : color === 'yellow' ? 'Sắp hạn' : color === 'green' ? 'Đã đóng' : 'N/A'}
                            </span>
                          </td>
                          <td className="py-4">
                            <span className="text-xs font-bold text-slate-500">{s.sessionsAttended || 0}/{s.totalSessions || currentClass.totalSessions} buổi</span>
                          </td>
                          <td className="py-4 text-right">
                            <button onClick={() => setActiveTab('students')} className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                              <User size={16}/>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Cột phải: Summary & Actions */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
              <h3 className="text-lg font-black text-slate-800 mb-4">Thao tác lớp</h3>
              <div className="space-y-3">
                <button 
                  onClick={(e) => handleEditClick(e, currentClass)}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg hover:bg-black flex items-center justify-center gap-2"
                >
                  <Edit size={16}/> Chỉnh sửa thông tin
                </button>
                <button 
                  onClick={() => deleteClass(currentClass.id)}
                  className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-red-100 flex items-center justify-center gap-2"
                >
                  <Trash size={16}/> Xóa lớp học
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo mã lớp hoặc tên..." 
            className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl border border-slate-200 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setSelectedClass(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-900/20 hover:bg-red-700"
        >
          <Plus size={18} /> Tạo lớp học mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClasses.map(cls => {
          const stats = getClassStats(cls.id);
          const teacher = teachers.find(t => t.id === cls.teacherId);
          return (
            <div 
              key={cls.id} 
              onClick={() => setViewDetailId(cls.id)}
              className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group relative cursor-pointer"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-4 bg-red-600 text-white rounded-[1.5rem] font-black shadow-lg shadow-red-900/20">{cls.code}</div>
                <div className="flex gap-1">
                  <button 
                    onClick={(e) => handleEditClick(e, cls)} 
                    className="p-2 text-slate-400 hover:text-blue-600"
                  >
                    <Edit size={18}/>
                  </button>
                </div>
              </div>
              <h4 className="text-xl font-black text-slate-800 leading-tight mb-1">{cls.name}</h4>
              <p className="text-xs font-bold text-red-600 uppercase tracking-widest mb-4 italic">{cls.days.join(', ')} • {cls.startTime}-{cls.endTime}</p>
              
              <div className="space-y-2 py-4 border-y border-slate-100">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-widest">Sĩ số:</span>
                  <span className="text-slate-800">{stats.studentCount} HV</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-widest">Giáo viên:</span>
                  <span className="text-slate-800 truncate max-w-[120px] text-right">{teacher?.name}</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400 uppercase tracking-widest">Doanh thu:</span>
                  <span className="text-green-600 font-black">{stats.totalIncome.toLocaleString()}đ</span>
                </div>
              </div>

              <div className="w-full mt-4 py-3 bg-slate-50 text-slate-600 rounded-xl font-black text-[10px] uppercase tracking-widest group-hover:bg-red-50 group-hover:text-red-600 flex items-center justify-center gap-2 transition-colors">
                Xem học viên & doanh thu <ChevronRight size={14}/>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in zoom-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-200 flex justify-between items-center font-black">
              <h3 className="text-xl text-slate-800 italic uppercase tracking-tighter">{selectedClass ? 'Sửa lớp học' : 'Tạo lớp học mới'}</h3>
              <button onClick={() => {setIsModalOpen(false); setSelectedClass(null);}} className="text-slate-400 hover:text-red-600"><X/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Mã lớp (K51, GT1...)</label>
                <input name="code" defaultValue={selectedClass?.code} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Tên lớp đầy đủ</label>
                <input name="name" defaultValue={selectedClass?.name} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-red-500 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Số phòng</label>
                <input name="roomNumber" placeholder="Phòng 102" defaultValue={selectedClass?.room} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Địa điểm cơ sở</label>
                <input name="location" placeholder="Tân Phú..." defaultValue={selectedClass?.location} required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Giáo viên hướng dẫn</label>
                <select name="teacherId" defaultValue={selectedClass?.teacherId} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none">
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Học phí lớp (VND)</label>
                <input name="tuitionFee" type="number" defaultValue={selectedClass?.tuitionFee} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Đơn giá buổi dạy (GV)</label>
                <input name="teacherRate" type="number" defaultValue={selectedClass?.teacherRate} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Lịch học</label>
                <input name="days" defaultValue={selectedClass?.days?.join(', ')} placeholder="T2, T4, T6" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Giờ học (Từ - Đến)</label>
                <div className="flex gap-2">
                  <input name="startTime" type="time" defaultValue={selectedClass?.startTime} className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
                  <input name="endTime" type="time" defaultValue={selectedClass?.endTime} className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Tổng số buổi</label>
                <input name="totalSessions" type="number" defaultValue={selectedClass?.totalSessions} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none" />
              </div>
              <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                <button type="button" onClick={() => {setIsModalOpen(false); setSelectedClass(null);}} className="px-6 py-3 font-bold text-slate-500 uppercase">Hủy</button>
                <button type="submit" className="px-10 py-3 bg-red-600 text-white rounded-xl font-black uppercase tracking-widest shadow-xl hover:bg-red-700">Lưu thông tin</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassManager;
