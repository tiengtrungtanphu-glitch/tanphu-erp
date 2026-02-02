
import React, { useState } from 'react';
// Fix: Corrected import name to match exported constant in constants.tsx
import { INITIAL_STUDENTS } from '../constants';
import { Student } from '../types';

const StudentList: React.FC = () => {
  // Fix: Initializing state with correct constant name
  const [students] = useState<Student[]>(INITIAL_STUDENTS);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
            + Thêm học viên
          </button>
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
            Xuất file Excel
          </button>
        </div>
        <div className="flex space-x-2">
          <select className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none">
            <option>Tất cả trạng thái</option>
            <option>Đang học</option>
            <option>Đã nghỉ</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Học viên</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Lớp học</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Liên hệ</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Học phí</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ngày đký</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.map((student) => (
              <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-xs font-bold">
                      {student.name.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-900">{student.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{student.classId}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{student.phone}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    student.tuitionStatus === 'Paid' ? 'bg-green-100 text-green-700' : 
                    student.tuitionStatus === 'Unpaid' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {student.tuitionStatus === 'Paid' ? 'Đã đóng' : student.tuitionStatus === 'Unpaid' ? 'Chưa đóng' : 'Cần đóng thêm'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{student.registrationDate}</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-gray-400 hover:text-red-600 mr-3">✏️</button>
                  <button className="text-gray-400 hover:text-red-600">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentList;
