
import React, { useState } from 'react';
// Fix: Corrected import name to match exported constant in constants.tsx
import { INITIAL_TEACHERS } from '../constants';
import { Teacher } from '../types';

const TeacherList: React.FC = () => {
  // Fix: Initializing state with correct constant name
  const [teachers, setTeachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  const calculateSalaryDetails = (t: Teacher) => {
    const basicEarn = t.teachingHours.basic * t.rates.basic;
    const commEarn = t.teachingHours.communication * t.rates.communication;
    const hskEarn = t.teachingHours.hsk * t.rates.hsk;
    const totalRates = basicEarn + commEarn + hskEarn;
    const total = t.baseSalary + totalRates + t.bonus;
    
    return { basicEarn, commEarn, hskEarn, totalRates, total };
  };

  const handlePayment = (teacherId: string) => {
    const now = new Date().toISOString().split('T')[0];
    setTeachers(prev => prev.map(t => 
      t.id === teacherId ? { ...t, paymentStatus: 'Paid', paidDate: now } : t
    ));
    // Also update selectedTeacher if open
    if (selectedTeacher && selectedTeacher.id === teacherId) {
      setSelectedTeacher({ ...selectedTeacher, paymentStatus: 'Paid', paidDate: now });
    }
  };

  const exportReport = () => {
    alert("Hệ thống đang trích xuất báo cáo lương tháng 05/2024... \nBáo cáo sẽ được tải về dưới dạng .xlsx");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Quản lý Giáo viên & Tiền lương</h3>
          <p className="text-sm text-gray-500 italic">Tháng 05/2024</p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={exportReport}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center shadow-sm"
          >
            <span className="mr-2">📄</span> Xuất báo cáo lương
          </button>
          <button className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors shadow-sm">
            + Thêm giáo viên mới
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {teachers.map(teacher => {
          const { total } = calculateSalaryDetails(teacher);
          return (
            <div key={teacher.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
              {/* Left Profile Section */}
              <div className="w-full md:w-1/3 bg-slate-50 p-6 flex flex-col items-center justify-center border-r border-gray-100">
                <div className="w-20 h-20 rounded-full bg-red-500 text-white flex items-center justify-center text-3xl font-bold shadow-md mb-4">
                  {teacher.name.charAt(0)}
                </div>
                <h4 className="font-bold text-gray-900 text-center">{teacher.name}</h4>
                <p className="text-xs font-semibold text-red-600 mb-1">{teacher.code}</p>
                <p className="text-xs text-gray-500 mb-4">{teacher.level}</p>
                
                <div className="w-full text-[10px] space-y-2 border-t border-gray-200 pt-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Ngân hàng:</span>
                    <span className="font-medium text-gray-700">{teacher.bankName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Số tài khoản:</span>
                    <span className="font-medium text-gray-700">{teacher.bankAccount}</span>
                  </div>
                </div>
              </div>

              {/* Right Salary Section */}
              <div className="flex-1 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      teacher.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {teacher.paymentStatus === 'Paid' ? 'Đã Thanh Toán' : 'Chờ Thanh Toán'}
                    </span>
                    {teacher.paidDate && (
                      <span className="text-[10px] text-gray-400">Ngày chi: {teacher.paidDate}</span>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Lương cơ bản:</span>
                      <span className="font-semibold">{teacher.baseSalary.toLocaleString()}đ</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      {/* Fix: Operator '+' cannot be applied to types 'unknown' and 'unknown' when Object.values is used in reduce */}
                      <span className="text-gray-500">Lương đứng lớp ({(Object.values(teacher.teachingHours) as number[]).reduce((a, b) => a + b, 0)}h):</span>
                      <span className="font-semibold text-blue-600">+{calculateSalaryDetails(teacher).totalRates.toLocaleString()}đ</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Phụ cấp & Thưởng:</span>
                      <span className="font-semibold text-green-600">+{teacher.bonus.toLocaleString()}đ</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-bold text-gray-800">TỔNG THU NHẬP:</span>
                    <span className="text-2xl font-black text-red-600">{total.toLocaleString()}đ</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => setSelectedTeacher(teacher)}
                      className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-200 transition-colors"
                    >
                      Chi tiết lương
                    </button>
                    {teacher.paymentStatus === 'Unpaid' ? (
                      <button 
                        onClick={() => handlePayment(teacher.id)}
                        className="px-3 py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors shadow-sm"
                      >
                        Xác nhận đã trả
                      </button>
                    ) : (
                      <button className="px-3 py-2 bg-green-50 text-green-600 border border-green-200 rounded-lg text-xs font-bold cursor-default">
                        ✓ Đã hoàn tất
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal Simulation */}
      {selectedTeacher && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
              <h4 className="text-lg font-bold">Bảng kê chi tiết lương: {selectedTeacher.name}</h4>
              <button onClick={() => setSelectedTeacher(null)} className="text-2xl leading-none">&times;</button>
            </div>
            
            <div className="p-8">
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <h5 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Thông tin cơ bản</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-gray-500">Mã giáo viên:</span>
                      <span className="font-medium">{selectedTeacher.code}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-gray-500">Tài khoản:</span>
                      <span className="font-medium">{selectedTeacher.bankAccount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Ngân hàng:</span>
                      <span className="font-medium">{selectedTeacher.bankName}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h5 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Chế độ đãi ngộ</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-gray-500">Lương cứng:</span>
                      <span className="font-medium text-green-600">{selectedTeacher.baseSalary.toLocaleString()}đ</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span className="text-gray-500">Đơn giá HSK:</span>
                      <span className="font-medium">{selectedTeacher.rates.hsk.toLocaleString()}đ/h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Đơn giá Giao tiếp:</span>
                      <span className="font-medium">{selectedTeacher.rates.communication.toLocaleString()}đ/h</span>
                    </div>
                  </div>
                </div>
              </div>

              <h5 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Thống kê giờ dạy tháng này</h5>
              <div className="bg-gray-50 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100 text-[10px] text-gray-500 uppercase">
                    <tr>
                      <th className="px-4 py-3">Loại lớp</th>
                      <th className="px-4 py-3 text-center">Số giờ</th>
                      <th className="px-4 py-3 text-right">Đơn giá</th>
                      <th className="px-4 py-3 text-right font-bold">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    <tr>
                      <td className="px-4 py-3 font-medium">Lớp cơ bản</td>
                      <td className="px-4 py-3 text-center">{selectedTeacher.teachingHours.basic}</td>
                      <td className="px-4 py-3 text-right text-gray-500">{selectedTeacher.rates.basic.toLocaleString()}đ</td>
                      <td className="px-4 py-3 text-right font-semibold">{(selectedTeacher.teachingHours.basic * selectedTeacher.rates.basic).toLocaleString()}đ</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Lớp giao tiếp</td>
                      <td className="px-4 py-3 text-center">{selectedTeacher.teachingHours.communication}</td>
                      <td className="px-4 py-3 text-right text-gray-500">{selectedTeacher.rates.communication.toLocaleString()}đ</td>
                      <td className="px-4 py-3 text-right font-semibold">{(selectedTeacher.teachingHours.communication * selectedTeacher.rates.communication).toLocaleString()}đ</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium">Lớp luyện HSK</td>
                      <td className="px-4 py-3 text-center">{selectedTeacher.teachingHours.hsk}</td>
                      <td className="px-4 py-3 text-right text-gray-500">{selectedTeacher.rates.hsk.toLocaleString()}đ</td>
                      <td className="px-4 py-3 text-right font-semibold">{(selectedTeacher.teachingHours.hsk * selectedTeacher.rates.hsk).toLocaleString()}đ</td>
                    </tr>
                    <tr className="bg-gray-100/50">
                      <td colSpan={3} className="px-4 py-3 font-bold text-right text-gray-700">Cộng thưởng chuyên cần:</td>
                      <td className="px-4 py-3 text-right font-bold text-green-600">+{selectedTeacher.bonus.toLocaleString()}đ</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-8 flex justify-between items-end">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Trạng thái thanh toán:</p>
                  <p className={`text-sm font-bold ${selectedTeacher.paymentStatus === 'Paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {selectedTeacher.paymentStatus === 'Paid' ? `Đã thanh toán (${selectedTeacher.paidDate})` : 'Chưa thanh toán'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-500">TỔNG CỘNG</p>
                  <p className="text-3xl font-black text-red-600">{calculateSalaryDetails(selectedTeacher).total.toLocaleString()}đ</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 flex justify-end space-x-3 border-t border-gray-100">
              <button 
                onClick={() => setSelectedTeacher(null)}
                className="px-6 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-100"
              >
                Đóng
              </button>
              <button 
                onClick={exportReport}
                className="px-6 py-2 bg-slate-800 text-white rounded-lg text-sm font-bold hover:bg-slate-900 shadow-lg"
              >
                In phiếu lương
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherList;
