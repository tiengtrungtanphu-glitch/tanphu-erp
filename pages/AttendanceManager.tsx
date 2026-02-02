
import React, { useState } from 'react';
import { useStore } from '../store';
import { AttendanceRecord } from '../types';
import { ChevronLeft, ChevronRight, CheckCircle, Clock, XCircle, AlertCircle, Calendar as CalendarIcon, Info } from 'lucide-react';
import { format, endOfMonth, eachDayOfInterval, isSameDay, addMonths } from 'date-fns';

const AttendanceManager: React.FC = () => {
  const { classes, teachers, attendance, recordAttendance } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(new Date());

  const days = eachDayOfInterval({
    start: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
    end: endOfMonth(currentDate),
  });

  const handleAttendance = (classId: string, status: AttendanceRecord['status']) => {
    const record: AttendanceRecord = {
      id: Date.now().toString(),
      date: format(selectedDay, 'yyyy-MM-dd'),
      classId,
      teacherId: classes.find(c => c.id === classId)?.teacherId || '',
      status
    };
    recordAttendance(record);
  };

  return (
    <div className="space-y-6">
      {/* Thông báo liên thông */}
      <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center gap-3 text-blue-700">
        <Info size={20}/>
        <p className="text-sm font-bold">Lưu ý: Chấm công "Đã dạy" sẽ tự động cộng 1 buổi học cho toàn bộ học viên trong lớp và cập nhật lương dự tính cho giáo viên.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar Section */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 text-red-600 rounded-2xl">
                <CalendarIcon size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">{format(currentDate, 'MMMM yyyy')}</h3>
                <p className="text-xs font-bold text-slate-400">Chọn ngày dạy của giáo viên</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setCurrentDate(addMonths(currentDate, -1))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><ChevronLeft/></button>
              <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><ChevronRight/></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(d => (
              <div key={d} className="py-2 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">{d}</div>
            ))}
            {days.map((day, i) => {
              const isSelected = isSameDay(day, selectedDay);
              const recordsOnDay = attendance.filter(r => r.date === format(day, 'yyyy-MM-dd'));
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDay(day)}
                  className={`
                    relative h-20 rounded-2xl border transition-all p-2 flex flex-col items-center justify-center
                    ${isSelected ? 'bg-red-600 border-red-600 text-white shadow-xl scale-105 z-10' : 'bg-slate-50 border-slate-100 text-slate-800 hover:border-red-200'}
                  `}
                >
                  <span className="text-sm font-black">{format(day, 'd')}</span>
                  <div className="mt-1 flex gap-1">
                    {recordsOnDay.map((r, ri) => (
                      <div key={ri} className={`w-1.5 h-1.5 rounded-full ${r.status === 'attended' ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Attendance Form Section */}
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm h-fit">
          <h4 className="text-lg font-black text-slate-800 mb-1">Điểm danh ngày {format(selectedDay, 'dd/MM')}</h4>
          <p className="text-xs font-bold text-slate-400 mb-6 uppercase tracking-widest">Danh sách lớp trong lịch</p>
          
          <div className="space-y-4">
            {classes.map(cls => {
              const currentRecord = attendance.find(r => r.date === format(selectedDay, 'yyyy-MM-dd') && r.classId === cls.id);
              const teacher = teachers.find(t => t.id === cls.teacherId);
              
              return (
                <div key={cls.id} className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-black text-slate-800 text-sm">{cls.code} - {cls.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-1">GV: {teacher?.name || 'N/A'}</p>
                    </div>
                    {currentRecord && (
                      <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg ${
                        currentRecord.status === 'attended' ? 'bg-green-100 text-green-700' : 
                        currentRecord.status === 'late' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {currentRecord.status === 'attended' ? 'Đã dạy' : 
                         currentRecord.status === 'late' ? 'Dạy trễ' : 
                         currentRecord.status === 'absent' ? 'Nghỉ' : 'Vắng'}
                      </span>
                    )}
                  </div>
                  {!currentRecord ? (
                    <div className="grid grid-cols-4 gap-2">
                      <button onClick={() => handleAttendance(cls.id, 'attended')} className="p-3 flex flex-col items-center gap-1 bg-white hover:bg-green-50 rounded-2xl transition-all border border-slate-100 shadow-sm">
                        <CheckCircle size={18} className="text-green-500" />
                        <span className="text-[9px] font-black uppercase">Dạy</span>
                      </button>
                      <button onClick={() => handleAttendance(cls.id, 'late')} className="p-3 flex flex-col items-center gap-1 bg-white hover:bg-yellow-50 rounded-2xl transition-all border border-slate-100 shadow-sm">
                        <Clock size={18} className="text-yellow-500" />
                        <span className="text-[9px] font-black uppercase">Trễ</span>
                      </button>
                      <button onClick={() => handleAttendance(cls.id, 'absent')} className="p-3 flex flex-col items-center gap-1 bg-white hover:bg-red-50 rounded-2xl transition-all border border-slate-100 shadow-sm">
                        <AlertCircle size={18} className="text-red-500" />
                        <span className="text-[9px] font-black uppercase">Nghỉ</span>
                      </button>
                      <button onClick={() => handleAttendance(cls.id, 'absent-no-reason')} className="p-3 flex flex-col items-center gap-1 bg-white hover:bg-slate-200 rounded-2xl transition-all border border-slate-100 shadow-sm">
                        <XCircle size={18} className="text-slate-500" />
                        <span className="text-[9px] font-black uppercase">Vắng</span>
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => handleAttendance(cls.id, 'attended')} className="w-full py-2 bg-slate-200 text-slate-500 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 hover:text-red-600 transition-colors">
                      Sửa trạng thái dạy
                    </button>
                  )}
                </div>
              );
            })}
            {classes.length === 0 && (
              <div className="py-10 text-center text-slate-400 italic text-sm">Chưa có lớp học nào được tạo...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceManager;
