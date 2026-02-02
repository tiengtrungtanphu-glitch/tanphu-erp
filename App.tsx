
import React, { useState, useMemo } from 'react';
import { useStore } from './store';
import { useTuitionStore } from './tuitionStore';
import { 
  LayoutDashboard, Users, BookOpen, GraduationCap, 
  CalendarCheck, CircleDollarSign, ShieldCheck, Settings, 
  Menu, X, Bell, Database, Wallet
} from 'lucide-react';
import { isBefore, differenceInDays } from 'date-fns';

import Dashboard from './pages/Dashboard';
import StudentManager from './pages/StudentManager';
import ClassManager from './pages/ClassManager';
import TeacherManager from './pages/TeacherManager';
import AttendanceManager from './pages/AttendanceManager';
import FinanceManager from './pages/FinanceManager';
import VipManager from './pages/VipManager';
import TuitionPage from './pages/TuitionPage';
import SettingsPage from './pages/Settings';

const App: React.FC = () => {
  const { activeTab, setActiveTab } = useStore();
  const { tuitionRecords } = useTuitionStore();
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  // Tính số lượng thông báo dựa trên học phí
  const notificationCount = useMemo(() => {
    const today = new Date();
    return tuitionRecords.filter(r => {
      const due = new Date(r.nextDueDate);
      return isBefore(due, today) || differenceInDays(due, today) <= 5;
    }).length;
  }, [tuitionRecords]);

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'students', icon: Users, label: 'Học viên' },
    { id: 'classes', icon: BookOpen, label: 'Lớp học' },
    { id: 'tuition', icon: Wallet, label: 'Học phí' },
    { id: 'teachers', icon: GraduationCap, label: 'Giáo viên' },
    { id: 'attendance', icon: CalendarCheck, label: 'Chấm công' },
    { id: 'finance', icon: CircleDollarSign, label: 'Tài chính' },
    { id: 'vip', icon: ShieldCheck, label: 'Thẻ VIP' },
    { id: 'settings', icon: Settings, label: 'Cài đặt' },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#0F172A] text-white transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center font-bold text-xl">TP</div>
            <span className="font-bold text-xl tracking-tight uppercase">Tân Phú ERP</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden"><X size={20}/></button>
        </div>

        <nav className="mt-6 px-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                ${activeTab === item.id ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
              `}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-8 left-0 right-0 px-6">
          <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-600 rounded-full"></div>
              <div>
                <p className="text-sm font-bold text-white">Admin Tân Phú</p>
                <p className="text-[10px] text-slate-500 uppercase font-black">Quản lý cấp cao</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-600"><Menu size={24}/></button>
            <h1 className="text-xl font-black text-slate-800 italic uppercase tracking-tighter">
              {menuItems.find(m => m.id === activeTab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setActiveTab('tuition')}
              className="relative text-slate-500 hover:text-red-600 transition-colors"
            >
              <Bell size={20} />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                  {notificationCount}
                </span>
              )}
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full text-slate-700 text-[10px] font-black uppercase hover:bg-slate-200 transition-all">
              <Database size={14} className="text-blue-600" />
              Cloud Sync
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 no-scrollbar bg-[#F8FAFC]">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'students' && <StudentManager />}
          {activeTab === 'classes' && <ClassManager />}
          {activeTab === 'tuition' && <TuitionPage />}
          {activeTab === 'teachers' && <TeacherManager />}
          {activeTab === 'attendance' && <AttendanceManager />}
          {activeTab === 'finance' && <FinanceManager />}
          {activeTab === 'vip' && <VipManager />}
          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
};

export default App;
