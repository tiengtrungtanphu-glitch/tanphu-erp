
import React, { useState } from 'react';
import { Transaction } from '../types';

interface FinanceManagerProps {
  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
}

const FinanceManager: React.FC<FinanceManagerProps> = ({ transactions, setTransactions }) => {
  const [showAdd, setShowAdd] = useState(false);

  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  const handleAdd = (t: any) => {
    setTransactions([...transactions, { ...t, id: 'tr-' + Date.now() }]);
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SummaryBox label="Tổng Thu" value={income} color="text-green-600" bg="bg-green-50" icon="💹" />
        <SummaryBox label="Tổng Chi" value={expense} color="text-red-600" bg="bg-red-50" icon="📉" />
        <SummaryBox label="Số dư" value={income - expense} color="text-blue-600" bg="bg-blue-50" icon="🏛️" />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Sổ cái Thu - Chi</h3>
          <button 
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-slate-800"
          >
            + Ghi chép mới
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] text-slate-400 font-black uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Ngày</th>
                <th className="px-6 py-4">Hạng mục</th>
                <th className="px-6 py-4">Nội dung</th>
                <th className="px-6 py-4 text-right">Số tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.slice().reverse().map(tr => (
                <tr key={tr.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-slate-500 font-mono">{tr.date}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold text-slate-800 px-2 py-1 bg-slate-100 rounded-lg">{tr.category}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 font-medium italic">"{tr.description}"</td>
                  <td className={`px-6 py-4 text-right font-black ${tr.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tr.type === 'income' ? '+' : '-'}{tr.amount.toLocaleString()}đ
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <TransactionFormModal onClose={() => setShowAdd(false)} onSave={handleAdd} />
      )}
    </div>
  );
};

const SummaryBox = ({ label, value, color, bg, icon }: any) => (
  <div className={`p-6 rounded-2xl ${bg} border border-white shadow-sm flex items-center space-x-4`}>
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <h4 className={`text-2xl font-black ${color}`}>{value.toLocaleString()}đ</h4>
    </div>
  </div>
);

const TransactionFormModal = ({ onClose, onSave }: any) => {
  const [formData, setFormData] = useState({
    type: 'income',
    category: 'Học phí',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    description: ''
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in slide-in-from-bottom-8 duration-300">
        <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
          <h3 className="font-bold italic uppercase tracking-tighter">Thu chi mới</h3>
          <button onClick={onClose} className="text-xl">&times;</button>
        </div>
        <form className="p-8 space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(formData); }}>
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button 
              type="button" 
              onClick={() => setFormData({...formData, type: 'income'})}
              className={`flex-1 py-2 rounded-xl text-xs font-black uppercase transition-all ${formData.type === 'income' ? 'bg-white shadow text-green-600' : 'text-slate-400'}`}
            >
              Thu Nhập
            </button>
            <button 
              type="button" 
              onClick={() => setFormData({...formData, type: 'expense'})}
              className={`flex-1 py-2 rounded-xl text-xs font-black uppercase transition-all ${formData.type === 'expense' ? 'bg-white shadow text-red-600' : 'text-slate-400'}`}
            >
              Chi Phí
            </button>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase">Hạng mục</label>
            <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl outline-none border-none focus:ring-2 focus:ring-slate-900" type="text" placeholder="Ví dụ: Marketing, Học phí..." onChange={e => setFormData({...formData, category: e.target.value})} />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase">Số tiền (VNĐ)</label>
            <input required className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl outline-none border-none focus:ring-2 focus:ring-slate-900 text-lg font-black" type="number" onChange={e => setFormData({...formData, amount: parseInt(e.target.value) || 0})} />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase">Mô tả ngắn</label>
            <textarea className="w-full mt-1 px-4 py-2 bg-slate-50 rounded-xl outline-none border-none focus:ring-2 focus:ring-slate-900 text-sm h-20" onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
          <div className="pt-6 flex space-x-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 font-bold text-slate-400">Hủy</button>
            <button type="submit" className="flex-1 py-3 font-bold text-white bg-slate-900 rounded-xl shadow-lg hover:bg-black">Lưu giao dịch</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FinanceManager;
