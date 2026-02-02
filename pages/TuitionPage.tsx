
import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../store';
import { useTuitionStore } from '../tuitionStore';
import { TuitionRecord, Student } from '../types';
import { calcNextDueDate } from '../utils/calcNextDueDate';
import { 
  Search, Wallet, DollarSign, Calendar, User, 
  BookOpen, Plus, Edit, Trash2, AlertCircle, CheckCircle, X, Clock,
  ArrowUpRight, AlertTriangle
} from 'lucide-react';
import { format, isBefore, differenceInDays } from 'date-fns';

const TuitionPage: React.FC = () => {
  const { students, classes, addTransaction, updateStudent } = useStore();
  const { tuitionRecords, addTuition, updateTuition, deleteTuition } = useTuitionStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<TuitionRecord | null>(null);

  const getStatus = (nextDueDate: string) => {
    const today = new Date();
    const due = new Date(nextDueDate);
    const diff = differenceInDays(due, today);
    if (isBefore(due, today)) return "overdue";
    if (diff <= 5) return "pending";
    return "paid";
  };

  const statusMap = {
    paid: { label: "Đã đóng", color: "bg-green-100 text-green-700 border-green-200" },
    pending: { label: "Sắp đến hạn", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    overdue: { label: "Còn nợ phí", color: "bg-red-100 text-red-700 border-red-200" }
  };

  const urgentStudents = useMemo(() => {
    return tuitionRecords.filter(r => getStatus(r.nextDueDate) !== 'paid').length;
  }, [tuitionRecords]);

  const filteredRecords = useMemo(() => {
    return tuitionRecords.filter(record => {
      const matchSearch = record.studentName.toLowerCase().includes(searchTerm.toLowerCase());
      const currentStatus = getStatus(record.nextDueDate);
      const matchStatus = filterStatus === 'All' || currentStatus === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [tuitionRecords, searchTerm, filterStatus]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Cảnh báo nợ phí */}
      {urgentStudents > 0 && (
        <div className="p-4 bg-red-600 rounded-[1.5rem] text-white flex items-center justify-between shadow-lg shadow-red-900/20">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl"><AlertTriangle size={20}/></div>
            <p className="font-bold text-sm">Có {urgentStudents} học viên đang trễ hạn hoặc sắp đến hạn đóng phí!</p>
          </div>
          <button onClick={() => setFilterStatus('overdue')} className="px-4 py-2 bg-white text-red-600 rounded-xl text-xs font-black uppercase tracking-widest">Xem ngay</button>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo tên học viên..." 
            className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-red-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-3">
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black text-slate-600 uppercase outline-none"
          >
            <option value="All">Tất cả</option>
            <option value="paid">Đã đóng</option>
            <option value="pending">Sắp đến hạn</option>
            <option value="overdue">Còn nợ</option>
          </select>
          <button 
            onClick={() => { setEditingRecord(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest shadow-lg hover:bg-red-700"
          >
            <Plus size={16} /> Thu phí mới
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecords.map(record => {
          const status = getStatus(record.nextDueDate);
          const style = statusMap[status];
          return (
            <div key={record.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
              <div className="flex justify-between items-start mb-6">
                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${style.color} flex items-center gap-1`}>
                   {style.label}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingRecord(record); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600"><Edit size={16}/></button>
                  <button onClick={() => deleteTuition(record.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={16}/></button>
                </div>
              </div>
              <h4 className="text-xl font-black text-slate-800 mb-1">{record.studentName}</h4>
              <p className="text-xs font-bold text-red-600 uppercase tracking-widest mb-4 flex items-center gap-1">
                <BookOpen size={12} /> {record.className}
              </p>
              <div className="space-y-3 pt-4 border-t border-slate-50 text-sm font-medium">
                <div className="flex justify-between"><span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Học phí:</span><span className="font-black text-slate-800">{record.tuitionAmount.toLocaleString()}đ</span></div>
                <div className="flex justify-between"><span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Hạn đóng:</span><span className={`font-black ${status === 'overdue' ? 'text-red-600 underline' : 'text-slate-800'}`}>{record.nextDueDate}</span></div>
                <div className="flex justify-between"><span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Tiến độ:</span><span className="font-bold text-slate-600">{record.attendedSessions}/{record.totalSessions} buổi</span></div>
              </div>
              {record.note && (
                <div className="mt-4 p-3 bg-red-50 rounded-xl border border-red-100 text-[10px] font-bold text-red-800 italic">
                  📝 {record.note}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <TuitionFormModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={(data) => {
            const status = getStatus(data.nextDueDate);
            if (editingRecord) updateTuition(data);
            else {
              addTuition(data);
              addTransaction({
                id: 'tr-' + Date.now(),
                type: 'income',
                category: 'Học phí',
                amount: data.tuitionAmount,
                date: data.paidDate,
                description: `Học phí: ${data.studentName} - Lớp ${data.className}`,
                studentId: data.studentId
              });
            }
            // Cập nhật payment info vào student store
            const student = students.find(s => s.id === data.studentId);
            if (student) {
              updateStudent({
                ...student,
                payment: {
                  amount: data.tuitionAmount,
                  paidDate: data.paidDate,
                  nextDueDate: data.nextDueDate,
                  totalSessions: data.totalSessions,
                  attendedSessions: data.attendedSessions,
                  status: status as any,
                  note: data.note
                }
              });
            }
            setIsModalOpen(false);
          }}
          editingRecord={editingRecord}
        />
      )}
    </div>
  );
};

const TuitionFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: TuitionRecord) => void;
  editingRecord: TuitionRecord | null;
}> = ({ onClose, onSave, editingRecord }) => {
  const { students, classes } = useStore();
  const [formData, setFormData] = useState<Partial<TuitionRecord>>(
    editingRecord || {
      studentId: '',
      studentName: '',
      className: '',
      tuitionAmount: 0,
      paidDate: new Date().toISOString().split('T')[0],
      nextDueDate: '',
      totalSessions: 24,
      attendedSessions: 0,
      scheduleType: '246',
      note: ''
    }
  );

  useEffect(() => {
    if (formData.paidDate && formData.totalSessions && formData.scheduleType) {
      const next = calcNextDueDate(new Date(formData.paidDate), Number(formData.totalSessions), formData.scheduleType as any);
      setFormData(prev => ({ ...prev, nextDueDate: next.toISOString().split('T')[0] }));
    }
  }, [formData.paidDate, formData.totalSessions, formData.scheduleType]);

  const handleStudentChange = (id: string) => {
    const student = students.find(s => s.id === id);
    const cls = classes.find(c => c.id === student?.classId);
    setFormData(prev => ({
      ...prev,
      studentId: id,
      studentName: student?.name || '',
      className: cls?.name || '',
      tuitionAmount: cls?.tuitionFee || 0,
      totalSessions: cls?.totalSessions || 24
    }));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in zoom-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden">
        <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
          <h3 className="text-xl font-black italic uppercase tracking-tighter">Biên lai thu phí</h3>
          <button onClick={onClose}><X size={24}/></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData as TuitionRecord); }} className="p-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Chọn học viên</label>
            <select required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none focus:ring-2 focus:ring-red-500" value={formData.studentId} onChange={(e) => handleStudentChange(e.target.value)}>
              <option value="">-- Danh sách học viên --</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Lịch học</label>
            <select required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none" value={formData.scheduleType} onChange={(e) => setFormData({...formData, scheduleType: e.target.value as any})}>
              <option value="246">Thứ 2 - 4 - 6</option>
              <option value="357">Thứ 3 - 5 - 7</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số buổi đóng</label>
            <input type="number" required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none" value={formData.totalSessions} onChange={(e) => setFormData({...formData, totalSessions: Number(e.target.value)})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày đóng tiền</label>
            <input type="date" required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none" value={formData.paidDate} onChange={(e) => setFormData({...formData, paidDate: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-red-600 uppercase tracking-widest ml-1 italic">Hạn đóng tiếp theo (Tự tính)</label>
            <input type="date" readOnly className="w-full px-5 py-4 rounded-2xl bg-red-50 border border-red-200 font-black text-red-600" value={formData.nextDueDate} />
          </div>
          <div className="md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ghi chú nợ phí (nếu có)</label>
            <textarea className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none h-20" placeholder="VD: Còn nợ 500k, sẽ đóng vào tuần sau..." value={formData.note} onChange={(e) => setFormData({...formData, note: e.target.value})} />
          </div>
          <div className="md:col-span-2 pt-4">
             <button type="submit" className="w-full py-5 bg-red-600 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl shadow-red-900/20 hover:bg-red-700 transition-all flex items-center justify-center gap-3">
               Lưu biên lai <ArrowUpRight size={20}/>
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TuitionPage;
