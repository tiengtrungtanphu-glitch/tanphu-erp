
import React, { useState, useEffect } from 'react';
// Fix: Corrected import name to match exported constant in constants.tsx
import { INITIAL_TRANSACTIONS } from '../constants';
import { Transaction } from '../types';
import { GeminiService } from '../services/geminiService';

const Financials: React.FC = () => {
  // Fix: Initializing state with correct constant name
  const [transactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [aiAnalysis, setAiAnalysis] = useState<string>("Đang phân tích dữ liệu...");

  useEffect(() => {
    const ai = new GeminiService();
    ai.analyzeFinance(transactions).then(res => setAiAnalysis(res));
  }, [transactions]);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 bg-gradient-to-br from-green-50 to-white">
          <p className="text-sm text-green-600 font-medium mb-1">Tổng thu</p>
          <h4 className="text-2xl font-bold">+{totalIncome.toLocaleString()}đ</h4>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 bg-gradient-to-br from-red-50 to-white">
          <p className="text-sm text-red-600 font-medium mb-1">Tổng chi</p>
          <h4 className="text-2xl font-bold">-{totalExpense.toLocaleString()}đ</h4>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 bg-gradient-to-br from-blue-50 to-white">
          <p className="text-sm text-blue-600 font-medium mb-1">Lợi nhuận dự kiến</p>
          <h4 className="text-2xl font-bold">{(totalIncome - totalExpense).toLocaleString()}đ</h4>
        </div>
      </div>

      <div className="bg-red-50 border border-red-100 p-6 rounded-xl">
        <div className="flex items-center space-x-2 mb-3">
          <span className="text-xl">🤖</span>
          <h4 className="font-bold text-red-800">Phân tích từ Trợ lý AI</h4>
        </div>
        <div className="text-sm text-red-700 leading-relaxed italic">
          "{aiAnalysis}"
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center">
          <h4 className="font-semibold">Lịch sử giao dịch</h4>
          <button className="text-red-600 text-sm font-medium">Xem tất cả</button>
        </div>
        <div className="p-0">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-6 py-3">Ngày</th>
                <th className="px-6 py-3">Hạng mục</th>
                <th className="px-6 py-3">Mô tả</th>
                <th className="px-6 py-3 text-right">Số tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map(tr => (
                <tr key={tr.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-500">{tr.date}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{tr.category}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{tr.description}</td>
                  <td className={`px-6 py-4 text-right font-bold ${tr.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tr.type === 'income' ? '+' : '-'}{tr.amount.toLocaleString()}đ
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Financials;
