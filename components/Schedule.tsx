
import React from 'react';
// Fix: Corrected import name to match exported constant in constants.tsx
import { INITIAL_CLASSES } from '../constants';

const Schedule: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Thời khóa biểu Trung tâm</h3>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Tuần này</button>
          <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium">+ Thêm ca học</button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
        <div className="grid grid-cols-7 gap-4">
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => (
            <div key={day} className="text-center font-bold text-gray-400 text-xs uppercase mb-4 tracking-widest">{day}</div>
          ))}
          
          {/* Mock calendar cells */}
          {Array.from({ length: 35 }).map((_, i) => {
            const dayNum = i + 1;
            const isToday = dayNum === 15;
            return (
              <div key={i} className={`h-32 border border-gray-100 rounded-lg p-2 ${isToday ? 'ring-2 ring-red-500 bg-red-50' : ''}`}>
                <span className="text-xs font-semibold text-gray-400">{dayNum}</span>
                {dayNum === 10 && (
                  <div className="mt-1 p-1.5 bg-blue-100 text-blue-700 rounded text-[10px] font-bold leading-tight">
                    Lớp HSK 1 - 18:00
                  </div>
                )}
                {dayNum === 15 && (
                  <div className="mt-1 p-1.5 bg-red-500 text-white rounded text-[10px] font-bold leading-tight">
                    Khai giảng Khóa GT 1
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {/* Fix: Using correct exported constant name */}
        {INITIAL_CLASSES.map(cls => (
          <div key={cls.id} className="bg-white border-l-4 border-red-500 p-5 rounded-r-xl shadow-sm">
            <h4 className="font-bold text-gray-900 mb-2">{cls.name}</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between">
                <span>⏰ Thời gian:</span>
                <span className="font-medium">{cls.startTime} - {cls.endTime}</span>
              </div>
              <div className="flex justify-between">
                <span>🗓️ Các ngày:</span>
                <span className="font-medium text-xs text-red-600">{cls.days.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span>📍 Phòng:</span>
                <span className="font-medium">{cls.room}</span>
              </div>
              <div className="flex justify-between">
                <span>👥 Sĩ số:</span>
                {/* Note: studentCount property is missing from ClassSession type; using fallback */}
                <span className="font-medium">{(cls as any).studentCount || 0} học viên</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Schedule;
