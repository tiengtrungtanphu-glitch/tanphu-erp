
import React from 'react';
import { ClassSession, Teacher } from '../types';

interface ScheduleManagerProps {
  classes: ClassSession[];
  teachers: Teacher[];
}

const ScheduleManager: React.FC<ScheduleManagerProps> = ({ classes, teachers }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Thời khóa biểu Trung tâm</h2>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-white border border-slate-100 rounded-xl text-xs font-bold text-slate-500 shadow-sm">Tháng này</button>
          <button className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold shadow hover:bg-red-700">+ Tạo lớp mới</button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="grid grid-cols-7 gap-2">
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => (
            <div key={day} className="py-4 text-center text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">{day}</div>
          ))}
          
          {Array.from({ length: 31 }).map((_, i) => {
            const dayNum = i + 1;
            const hasClass = dayNum % 2 === 0;
            return (
              <div key={i} className={`h-24 sm:h-32 border border-slate-50 rounded-2xl p-2 transition-all hover:bg-slate-50/50 group`}>
                <span className="text-[10px] font-bold text-slate-300 group-hover:text-slate-500">{dayNum}</span>
                {dayNum === 10 && (
                  <div className="mt-2 p-2 bg-red-100 border-l-4 border-red-500 rounded-r-lg text-[9px] font-black text-red-700 leading-tight">
                    GT1 - 18:00
                  </div>
                )}
                {dayNum === 15 && (
                  <div className="mt-2 p-2 bg-blue-100 border-l-4 border-blue-500 rounded-r-lg text-[9px] font-black text-blue-700 leading-tight">
                    HSK4 - 19:30
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classes.map(cls => (
          <div key={cls.id} className="bg-white p-6 rounded-2xl border-t-4 border-red-600 shadow-sm space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-black text-slate-800 tracking-tight leading-tight">{cls.name}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">{cls.level}</p>
              </div>
              <span className="bg-slate-100 p-2 rounded-lg text-lg">🏫</span>
            </div>
            
            <div className="space-y-2">
              <ScheduleDetail icon="🕒" label="Thời gian" value={`${cls.startTime} - ${cls.endTime}`} />
              <ScheduleDetail icon="📅" label="Lịch học" value={cls.days.join(', ')} />
              <ScheduleDetail icon="👨‍🏫" label="Giáo viên" value={teachers.find(t => t.id === cls.teacherId)?.name || 'N/A'} />
              <ScheduleDetail icon="📍" label="Phòng học" value={cls.room} />
            </div>

            <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400">TIẾN ĐỘ KHÓA</span>
              <span className="text-xs font-black text-red-600">8/{cls.totalSessions} buổi</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ScheduleDetail = ({ icon, label, value }: any) => (
  <div className="flex items-center text-xs">
    <span className="mr-3">{icon}</span>
    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] w-20">{label}:</span>
    <span className="text-slate-700 font-bold">{value}</span>
  </div>
);

export default ScheduleManager;
