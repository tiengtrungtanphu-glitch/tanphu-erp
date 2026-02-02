
import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { useTuitionStore } from '../tuitionStore';
import { useVipStore } from '../vipStore';
import { exportToJson, importFromJson } from '../services/storage';
import { syncToGoogleSheets, initGoogleApi } from '../services/googleSheets';
import { Download, Upload, RefreshCw, Trash2, ShieldAlert, CheckCircle2, Loader2 } from 'lucide-react';

const Settings: React.FC = () => {
  const store = useStore();
  const { tuitionRecords } = useTuitionStore();
  const { vipMembers } = useVipStore();
  const { students, teachers, classes, transactions, attendance, setAllData } = store;

  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  useEffect(() => {
    initGoogleApi();
  }, []);

  const handleBackup = () => {
    const data = { students, teachers, classes, transactions, attendance, tuitionRecords, vipMembers };
    exportToJson(data);
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const data = await importFromJson(e.target.files[0]);
        setAllData(data);
        alert('Phục hồi dữ liệu thành công!');
      } catch (err) {
        alert('Lỗi: File không đúng định dạng ERP.');
      }
    }
  };

  const handleCloudSync = async () => {
    setIsLoading(true);
    setSyncStatus("Đang khởi tạo kết nối...");
    try {
      const database = { students, teachers, classes, transactions, tuitionRecords, vipMembers };
      setSyncStatus("Đang đẩy dữ liệu lên Google Sheets...");
      await syncToGoogleSheets(database);
      setSyncStatus("Đồng bộ thành công!");
      setTimeout(() => setSyncStatus(null), 3000);
    } catch (error) {
      console.error(error);
      alert('Lỗi khi đồng bộ! Vui lòng kiểm tra lại quyền truy cập Google.');
      setSyncStatus(null);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAll = () => {
    if (confirm('BẠN CÓ CHẮC CHẮN? Tất cả dữ liệu Local sẽ bị xoá vĩnh viễn.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in duration-300">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2 italic uppercase tracking-tighter">
          <RefreshCw className="text-red-600" /> Hệ thống Sao lưu & Đồng bộ
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button onClick={handleBackup} className="flex items-center gap-4 p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-all text-left">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl shadow-sm"><Download size={24}/></div>
            <div>
              <p className="font-black text-slate-800 uppercase text-xs tracking-widest">Xuất file Backup</p>
              <p className="text-xs text-slate-500 mt-1">Lưu trữ dữ liệu an toàn dưới máy tính cá nhân.</p>
            </div>
          </button>

          <label className="flex items-center gap-4 p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-slate-100 transition-all text-left cursor-pointer">
            <div className="bg-purple-100 text-purple-600 p-3 rounded-xl shadow-sm"><Upload size={24}/></div>
            <div>
              <p className="font-black text-slate-800 uppercase text-xs tracking-widest">Khôi phục Dữ liệu</p>
              <p className="text-xs text-slate-500 mt-1">Tải file .json đã backup để phục hồi hệ thống.</p>
              <input type="file" accept=".json" onChange={handleRestore} className="hidden" />
            </div>
          </label>

          <button 
            disabled={isLoading}
            onClick={handleCloudSync} 
            className={`flex items-center gap-4 p-6 bg-red-50 rounded-2xl border border-red-100 hover:bg-red-100 transition-all text-left md:col-span-2 relative overflow-hidden ${isLoading ? 'opacity-50' : ''}`}
          >
            <div className={`p-3 rounded-xl shadow-sm ${syncStatus ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
              {isLoading ? <Loader2 className="animate-spin" size={24}/> : syncStatus ? <CheckCircle2 size={24}/> : <RefreshCw size={24}/>}
            </div>
            <div>
              <p className="font-black text-slate-800 uppercase text-xs tracking-widest">
                {syncStatus || "Đồng bộ Google Sheets (OAuth)"}
              </p>
              <p className="text-xs text-slate-500 mt-1">Tự động tạo bảng tính và đồng bộ 6 tab dữ liệu chuyên sâu.</p>
            </div>
            {isLoading && (
              <div className="absolute bottom-0 left-0 h-1 bg-red-600 animate-pulse w-full"></div>
            )}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-red-200 shadow-sm p-8">
        <h3 className="text-xl font-bold text-red-600 mb-6 flex items-center gap-2 uppercase italic tracking-tighter">
          <ShieldAlert /> Khu vực Nguy Hiểm
        </h3>
        <div className="p-6 bg-red-50 rounded-2xl border border-red-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-black text-red-800 uppercase text-xs">Reset Toàn bộ Hệ Thống</p>
            <p className="text-xs text-red-600 mt-1">Cẩn thận: Tất cả dữ liệu học phí, học viên, lớp học sẽ bị xóa vĩnh viễn khỏi Local Storage.</p>
          </div>
          <button onClick={clearAll} className="px-8 py-3 bg-red-600 text-white rounded-xl font-black uppercase text-xs tracking-widest hover:bg-red-700 shadow-xl shadow-red-900/20">
            Xoá Dữ Liệu
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
