
import React, { useState, useMemo } from 'react';
import { useStore } from '../store';
import { useRevenueStore } from '../revenueStore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, LineChart, Line, Legend 
} from 'recharts';
import { 
  Users, DollarSign, BarChart as BarChartIcon, 
  TrendingUp, CreditCard, Calendar, Filter, BookOpen
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { students, transactions, classes } = useStore();
  const { revenueData } = useRevenueStore();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState('All');

  const analyticsData = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, i) => {
      const m = (i + 1).toString().padStart(2, '0');
      return {
        month: `T${i + 1}`,
        monthKey: `${selectedYear}-${m}`,
        tuition: 0,
        vip: 0,
        other: 0,
        expense: 0,
        totalRevenue: 0,
        profit: 0
      };
    });

    const filteredTransactions = transactions.filter(t => {
      const [y, m] = t.date.split('-');
      const matchYear = y === selectedYear;
      const matchMonth = selectedMonth === 'All' || m === selectedMonth;
      
      let matchCourse = true;
      if (selectedCourse !== 'All' && t.classId) {
        const cls = classes.find(c => c.id === t.classId);
        matchCourse = cls?.type === selectedCourse;
      }

      return matchYear && matchMonth && matchCourse;
    });

    filteredTransactions.forEach(t => {
      const monthIdx = parseInt(t.date.split('-')[1]) - 1;
      if (t.type === 'income') {
        if (t.category === 'Học phí') months[monthIdx].tuition += t.amount;
        else months[monthIdx].other += t.amount;
        months[monthIdx].totalRevenue += t.amount;
      } else {
        months[monthIdx].expense += t.amount;
      }
    });

    revenueData.forEach(r => {
      if (r.year === selectedYear && r.source === 'VIP') {
        const monthIdx = parseInt(r.month.split('-')[1]) - 1;
        if (selectedMonth === 'All' || r.month.split('-')[1] === selectedMonth) {
          months[monthIdx].vip += r.amount;
          months[monthIdx].totalRevenue += r.amount;
        }
      }
    });

    months.forEach(m => m.profit = m.totalRevenue - m.expense);

    const stats = months.reduce((acc, curr) => ({
      totalRev: acc.totalRev + curr.totalRevenue,
      totalExp: acc.totalExp + curr.expense,
      totalVIP: acc.totalVIP + curr.vip
    }), { totalRev: 0, totalExp: 0, totalVIP: 0 });

    return { months, stats };
  }, [transactions, revenueData, classes, selectedYear, selectedMonth, selectedCourse]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <BarChartIcon className="text-red-600" /> Thống kê Tài chính
          </h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Dữ liệu tổng hợp từ module Tài chính</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <FilterSelect value={selectedYear} onChange={setSelectedYear} options={['2024', '2025', '2026']} label="Năm" />
          <FilterSelect value={selectedMonth} onChange={setSelectedMonth} options={['All', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']} label="Tháng" />
          <FilterSelect value={selectedCourse} onChange={setSelectedCourse} options={['All', 'hsk', 'communication', 'one-one', 'intensive']} label="Khóa học" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Tổng thu năm" value={analyticsData.stats.totalRev} icon={DollarSign} color="text-green-600" bg="bg-green-100" />
        <StatCard label="Tổng chi năm" value={analyticsData.stats.totalExp} icon={TrendingDown} color="text-red-600" bg="bg-red-100" />
        <StatCard label="Lợi nhuận năm" value={analyticsData.stats.totalRev - analyticsData.stats.totalExp} icon={TrendingUp} color="text-blue-600" bg="bg-blue-100" />
        <StatCard label="Doanh thu VIP" value={analyticsData.stats.totalVIP} icon={CreditCard} color="text-orange-600" bg="bg-orange-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-2 uppercase italic tracking-tighter">
            <DollarSign className="text-green-600" /> Thu nhập & Chi phí
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analyticsData.months}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar name="Doanh thu" dataKey="totalRevenue" fill="#ef4444" radius={[10, 10, 0, 0]} />
                <Bar name="Chi phí" dataKey="expense" fill="#334155" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-2 uppercase italic tracking-tighter">
            <TrendingUp className="text-blue-600" /> Tăng trưởng Lợi nhuận
          </h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analyticsData.months}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 'bold'}} />
                <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Line name="Lợi nhuận" type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={4} dot={{ r: 6, fill: '#22c55e' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const FilterSelect = ({ value, onChange, options, label }: any) => (
  <div className="flex flex-col gap-1">
    <span className="text-[10px] font-black text-slate-400 uppercase ml-1">{label}</span>
    <select 
      className="bg-slate-100 border-none outline-none font-black text-slate-800 px-4 py-2 rounded-xl cursor-pointer text-xs"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {options.map((o: any) => <option key={o} value={o}>{o === 'All' ? 'Tất cả' : o}</option>)}
    </select>
  </div>
);

const TrendingDown = ({ size, className }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
    <polyline points="17 18 23 18 23 12"></polyline>
  </svg>
);

const StatCard = ({ label, value, icon: Icon, color, bg }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className={`${bg} ${color} w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-sm`}>
      <Icon size={24} />
    </div>
    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{label}</p>
    <h3 className="text-2xl font-black text-slate-800 mt-1">{value.toLocaleString()}đ</h3>
  </div>
);

export default Dashboard;
