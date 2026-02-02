
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Student, Teacher, ClassSession, Transaction } from '../types';

interface DashboardProps {
  students: Student[];
  teachers: Teacher[];
  classes: ClassSession[];
  transactions: Transaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ students, teachers, classes, transactions }) => {
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const profit = totalIncome - totalExpense;

  // Mock monthly data based on actual transactions
  const chartData = [
    { name: 'Tháng 3', thu: 12000000, chi: 8000000 },
    { name: 'Tháng 4', thu: 15000000, chi: 9000000 },
    { name: 'Tháng 5', thu: totalIncome, chi: totalExpense },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Tổng học viên" value={students.length} sub="Chủ yếu Sơ cấp" icon="👥" color="text-blue-600" />
        <StatCard title="Doanh thu" value={`${(totalIncome / 1000000).toFixed(1)}M`} sub="Tháng này" icon="💰" color="text-green-600" />
        <StatCard title="Lợi nhuận" value={`${(profit / 1000000).toFixed(1)}M`} sub="Tháng này" icon="📊" color="text-red-600" />
        <StatCard title="Lớp hoạt động" value={classes.length} sub="Full công suất" icon="🏫" color="text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6 flex items-center">
            <span className="mr-2">📈</span> Doanh thu & Chi phí
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorThu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="thu" stroke="#ef4444" fillOpacity={1} fill="url(#colorThu)" strokeWidth={3} />
                <Area type="monotone" dataKey="chi" stroke="#334155" fillOpacity={0.1} fill="#334155" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6 flex items-center">
            <span className="mr-2">🎯</span> Mục tiêu đào tạo
          </h3>
          <div className="space-y-4">
            <GoalProgress label="HSK Luyện thi" current={8} target={15} color="bg-red-500" />
            <GoalProgress label="Giao tiếp cấp tốc" current={12} target={20} color="bg-blue-500" />
            <GoalProgress label="Tiếng Trung trẻ em" current={5} target={10} color="bg-yellow-500" />
            <GoalProgress label="Doanh nghiệp" current={2} target={5} color="bg-green-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, sub, icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{title}</p>
        <h4 className="text-3xl font-black text-slate-800">{value}</h4>
        <p className="text-xs text-gray-400 mt-2">{sub}</p>
      </div>
      <div className={`p-3 rounded-xl bg-gray-50 ${color} text-2xl shadow-inner`}>
        {icon}
      </div>
    </div>
  </div>
);

const GoalProgress = ({ label, current, target, color }: any) => {
  const percent = Math.min(100, (current / target) * 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="text-slate-400">{current}/{target}</span>
      </div>
      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
        <div className={`${color} h-full rounded-full transition-all duration-1000`} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  );
};

export default Dashboard;
