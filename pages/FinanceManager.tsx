
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { useRevenueStore } from '../revenueStore';
import { Transaction } from '../types';
import { 
  Search, Plus, TrendingUp, TrendingDown, Wallet, X, 
  Calendar, List, User, BookOpen, GraduationCap, MapPin
} from 'lucide-react';
import { format, isWithinInterval, endOfMonth, addMonths, endOfYear } from 'date-fns';

const FinanceManager: React.FC = () => {
  const { transactions, students, classes, teachers, addTransaction } = useStore();
  const { revenueData } = useRevenueStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterRange, setFilterRange] = useState<'thisMonth' | 'last3Months' | 'thisYear' | 'all'>('thisMonth');
  
  const [filterStudent, setFilterStudent] = useState('All');
  const [filterClass, setFilterClass] = useState('All');
  const [filterTeacher, setFilterTeacher] = useState('All');

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const date = new Date(t.date);
      let matchRange = true;
      if (filterRange === 'thisMonth') matchRange = isWithinInterval(date, { start: new Date(now.getFullYear(), now.getMonth(), 1), end: endOfMonth(now) });
      else if (filterRange === 'last3Months') matchRange = isWithinInterval(date, { start: addMonths(now, -3), end: now });
      else if (filterRange === 'thisYear') matchRange = isWithinInterval(date, { start: new Date(now.getFullYear(), 0, 1), end: endOfYear(now) });

      const matchStudent = filterStudent === 'All' || t.studentId === filterStudent;
      const matchClass = filterClass === 'All' || t.classId === filterClass;
      
      let matchTeacher = true;
      if (filterTeacher !== 'All' && t.classId) {
        const cls = classes.find(c => c.id === t.classId);
        matchTeacher = cls?.teacherId === filterTeacher;
      } else if (filterTeacher !== 'All' && t.teacherId) {
        matchTeacher = t.teacherId === filterTeacher;
      }

      return matchRange && matchStudent && matchClass && matchTeacher;
    });
  }, [transactions, filterRange, filterStudent, filterClass, filterTeacher, classes]);

  const annualSummary = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, income: 0, expense: 0, profit: 0 }));
    revenueData.forEach(r => {
      if (r.year === new Date().getFullYear().toString()) {
        const mIdx = parseInt(r.month.split('-')[1]) - 1;
        months[mIdx].income += r.amount;
      }
    });
    transactions.forEach(t => {
      const [y, m] = t.date.split('-');
      if (y === new Date().getFullYear().toString()) {
        const mIdx = parseInt(m) - 1;
        if (t.type === 'expense') months[mIdx].expense += t.amount;
        else months[mIdx].income += t.amount;
      }
    });
    months.forEach(m => m.profit = m.income - m.expense);
    return months;
  }, [revenueData, transactions]);

  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-8 p-2 md:p-0">
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-wrap items-end gap-4">
        <FilterBox label="Thời gian" value={filterRange} onChange={setFilterRange} options={[
          {id: 'thisMonth', label: 'Tháng này'}, {id: 'last3Months', label: '3 tháng'}, {id: 'thisYear', label: 'Năm nay'}, {id: 'all', label: 'Tất cả'}
        ]} />
        <FilterBox label="Học viên" value={filterStudent} onChange={setFilterStudent} options={[{id: 'All', label: 'Tất cả'}, ...students.map(s => ({id: s.id, label: s.name}))]} />
        <FilterBox label="Lớp học" value={filterClass} onChange={setFilterClass} options={[{id: 'All', label: 'Tất cả'}, ...classes.map(c => ({id: c.id, label: c.code}))]} />
        <FilterBox label="Giáo viên" value={filterTeacher} onChange={setFilterTeacher} options={[{id: 'All', label: 'Tất cả'}, ...teachers.map(t => ({id: t.id, label: t.name}))]} />
        
        <button onClick={() => setIsModalOpen(true)} className="ml-auto px-6 py-3 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-red-900/20 hover:bg-red-700 transition-all flex items-center gap-2">
          <Plus size={16}/> Ghi chép mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryCard label="Tổng thu kỳ này" value={totalIncome} color="text-green-600" bg="bg-green-50" icon={TrendingUp} />
        <SummaryCard label="Tổng chi kỳ này" value={totalExpense} color="text-red-600" bg="bg-red-50" icon={TrendingDown} />
        <SummaryCard label="Số dư" value={totalIncome - totalExpense} color="text-blue-600" bg="bg-blue-50" icon={Wallet} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden h-fit">
          <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
            <h3 className="font-black text-slate-800 flex items-center gap-2 italic uppercase tracking-tighter">
              <List className="text-red-600" /> Sổ cái giao dịch chi tiết
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <th className="px-8 py-5">Ngày / Hạng mục</th>
                  <th className="px-8 py-5">Mô tả giao dịch</th>
                  <th className="px-8 py-5 text-right">Số tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.slice().reverse().map(tx => {
                  const student = students.find(s => s.id === tx.studentId);
                  const cls = classes.find(c => c.id === tx.classId);
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-5">
                        <p className="text-xs font-black text-slate-400 mb-1">{tx.date}</p>
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${tx.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <p className="text-sm font-bold text-slate-800 leading-snug">{tx.description}</p>
                        <div className="flex gap-3 mt-1 opacity-60">
                          {student && <Tag icon={User} text={student.name} />}
                          {cls && <Tag icon={BookOpen} text={cls.code} />}
                          {tx.location && <Tag icon={MapPin} text={tx.location} />}
                        </div>
                      </td>
                      <td className={`px-8 py-5 text-right font-black text-lg ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()}đ
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredTransactions.length === 0 && <div className="py-20 text-center text-slate-400 italic">Không tìm thấy giao dịch nào...</div>}
          </div>
        </div>

        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl h-fit">
          <h3 className="text-xl font-black mb-8 flex items-center gap-2 uppercase tracking-tighter italic">
            <Calendar className="text-red-500" /> Tổng kết năm {new Date().getFullYear()}
          </h3>
          <div className="space-y-1">
            <div className="grid grid-cols-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 ml-1">
              <span>Tháng</span>
              <span className="text-right">Thu</span>
              <span className="text-right">Chi</span>
              <span className="text-right text-blue-400">Lời</span>
            </div>
            <div className="space-y-2 max-h-[500px] overflow-y-auto no-scrollbar pr-1">
              {annualSummary.map(m => (
                <div key={m.month} className="grid grid-cols-4 text-xs font-black p-3 rounded-2xl border border-white/5 bg-white/5 items-center">
                  <span className="text-slate-400">Tháng {m.month}</span>
                  <span className="text-right text-green-400">{Math.round(m.income/1000).toLocaleString()}k</span>
                  <span className="text-right text-red-400">{Math.round(m.expense/1000).toLocaleString()}k</span>
                  <span className={`text-right font-black text-sm ${m.profit >= 0 ? 'text-blue-400' : 'text-orange-500'}`}>{Math.round(m.profit/1000).toLocaleString()}k</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <TransactionFormModal 
          onClose={() => setIsModalOpen(false)} 
          students={students} 
          classes={classes}
          onSave={(t:any) => { addTransaction({...t, id: 'tr-' + Date.now()}); setIsModalOpen(false); }} 
        />
      )}
    </div>
  );
};

const Tag = ({ icon: Icon, text }: any) => (
  <span className="flex items-center gap-1 text-[10px] font-black uppercase text-slate-500">
    <Icon size={10} className="text-red-500" /> {text}
  </span>
);

const FilterBox = ({ label, value, onChange, options }: any) => (
  <div className="flex flex-col gap-1.5 min-w-[120px]">
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</span>
    <select 
      className="w-full bg-slate-50 border border-slate-200 outline-none font-bold text-slate-800 px-4 py-2.5 rounded-xl cursor-pointer text-xs"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o: any) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  </div>
);

const SummaryCard = ({ label, value, color, bg, icon: Icon }: any) => (
  <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
    <div className={`p-4 ${bg} ${color} rounded-[1.5rem] shadow-inner transition-transform group-hover:scale-110`}><Icon size={32} /></div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <h3 className={`text-2xl font-black text-slate-800`}>{value.toLocaleString()}đ</h3>
    </div>
  </div>
);

const TransactionFormModal = ({ onClose, onSave, students, classes }: any) => {
  const [formData, setFormData] = useState({ 
    type: 'income', 
    category: 'Học phí', 
    amount: 0, 
    date: format(new Date(), 'yyyy-MM-dd'), 
    description: '',
    studentId: '',
    classId: ''
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
          <h3 className="font-black italic uppercase italic tracking-tighter">Ghi chép thu chi</h3>
          <button onClick={onClose}><X size={24}/></button>
        </div>
        <form onSubmit={(e) => { 
          e.preventDefault(); 
          let finalDesc = formData.description;
          if (formData.category === 'Học phí' && formData.studentId && formData.classId) {
            const student = students.find((s:any) => s.id === formData.studentId);
            const cls = classes.find((c:any) => c.id === formData.classId);
            finalDesc = `Học phí: ${student?.name} - Khóa ${cls?.type.toUpperCase()} - Lớp ${cls?.code} - ${cls?.location}`;
          }
          onSave({...formData, description: finalDesc}); 
        }} className="p-8 space-y-4 font-bold">
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button type="button" onClick={() => setFormData({...formData, type: 'income'})} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase transition-all ${formData.type === 'income' ? 'bg-white shadow text-green-600' : 'text-slate-400'}`}>Thu</button>
            <button type="button" onClick={() => setFormData({...formData, type: 'expense'})} className={`flex-1 py-2 rounded-xl text-xs font-black uppercase transition-all ${formData.type === 'expense' ? 'bg-white shadow text-red-600' : 'text-slate-400'}`}>Chi</button>
          </div>
          <select className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-sm" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
            <option value="Học phí">Học phí</option>
            <option value="Thẻ VIP">Thẻ VIP</option>
            <option value="Tiền lương">Tiền lương</option>
            <option value="Marketing">Marketing</option>
            <option value="Mặt bằng">Mặt bằng</option>
            <option value="Khác">Khác</option>
          </select>
          {formData.category === 'Học phí' && (
            <div className="grid grid-cols-1 gap-3">
              <select required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs" onChange={e => setFormData({...formData, studentId: e.target.value})}>
                <option value="">-- Chọn Học viên --</option>
                {students.map((s:any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select required className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs" onChange={e => setFormData({...formData, classId: e.target.value})}>
                <option value="">-- Chọn Lớp học --</option>
                {classes.map((c:any) => <option key={c.id} value={c.id}>{c.code} - {c.name}</option>)}
              </select>
            </div>
          )}
          <input required type="number" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none font-black text-xl text-green-600" placeholder="Số tiền..." onChange={e => setFormData({...formData, amount: parseInt(e.target.value) || 0})} />
          <input type="date" className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-sm" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
          {formData.category !== 'Học phí' && <textarea className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 outline-none text-xs h-20" placeholder="Mô tả..." onChange={e => setFormData({...formData, description: e.target.value})} />}
          <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl hover:bg-black transition-all">Lưu giao dịch</button>
        </form>
      </div>
    </div>
  );
};

export default FinanceManager;
