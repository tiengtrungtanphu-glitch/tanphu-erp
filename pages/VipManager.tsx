
import React, { useState, useMemo } from 'react';
import { useVipStore } from '../vipStore';
import { useRevenueStore } from '../revenueStore';
import { VipMember, RevenueRecord } from '../types';
import { 
  Search, Star, Edit, Trash2, Plus, Save, X, 
  Calendar, CreditCard, Users, DollarSign 
} from 'lucide-react';
import { format, addDays } from 'date-fns';

const VipCard: React.FC<{ 
  member: VipMember; 
  onEdit: (m: VipMember) => void; 
  onDelete: (id: string) => void 
}> = ({ member, onEdit, onDelete }) => {
  const isExpired = new Date(member.expireDate) < new Date();

  return (
    <div className="relative overflow-hidden bg-white rounded-[2rem] border border-orange-100 shadow-sm hover:shadow-xl transition-all group animate-in fade-in zoom-in duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 opacity-10 ${isExpired ? 'bg-slate-500' : 'bg-orange-500'}`}></div>
      
      <div className="p-8 relative">
        <div className="flex justify-between items-start mb-6">
          <div className={`p-4 rounded-2xl shadow-lg ${isExpired ? 'bg-slate-400' : 'bg-orange-500'} text-white`}>
            <Star size={28} />
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">{member.vipType}</p>
            <p className="text-sm font-black text-slate-800 uppercase italic">Tân Phú VIP Card</p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xl border-2 border-orange-50">
            {member.name.charAt(0)}
          </div>
          <div>
            <h4 className="text-xl font-black text-slate-800">{member.name}</h4>
            <p className="text-sm font-bold text-slate-400">{member.phone}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-6">
          <div className="flex items-center gap-3 text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-2xl">
            <Calendar size={14} className="text-orange-500" />
            <span>Hạn: {member.issuedDate} - {member.expireDate}</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-orange-700 bg-orange-50 p-3 rounded-2xl border border-orange-100">
            <CreditCard size={14} className="text-orange-600" />
            <span>Giá: {member.price.toLocaleString()}đ</span>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => onEdit(member)} className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2">
            <Edit size={14} /> Sửa thẻ
          </button>
          <button onClick={() => onDelete(member.id)} className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all">
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const VipFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSave: (member: VipMember) => void;
  editingMember: VipMember | null;
}> = ({ isOpen, onClose, onSave, editingMember }) => {
  const [formData, setFormData] = useState<Partial<VipMember>>(
    editingMember || {
      name: '',
      phone: '',
      className: 'HSK 1',
      vipType: 'VIP 1',
      price: 1500000,
      issuedDate: format(new Date(), 'yyyy-MM-dd'),
      expireDate: format(addDays(new Date(), 365), 'yyyy-MM-dd'),
      notes: ''
    }
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData as VipMember,
      id: editingMember?.id || Date.now().toString()
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="p-8 bg-orange-500 text-white flex justify-between items-center">
          <h3 className="text-xl font-black italic uppercase tracking-tight">Cấp Thẻ Hội Viên VIP</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X size={24}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase">Họ và tên</label>
            <input required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none focus:ring-2 focus:ring-orange-500" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase">Số điện thoại</label>
            <input required className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none focus:ring-2 focus:ring-orange-500" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase">Lớp học</label>
            <select className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none focus:ring-2 focus:ring-orange-500" value={formData.className} onChange={(e) => setFormData({...formData, className: e.target.value})}>
              <option value="HSK 1">HSK 1</option>
              <option value="HSK 2">HSK 2</option>
              <option value="HSK 3">HSK 3</option>
              <option value="Giao tiếp 1">Giao tiếp 1</option>
              <option value="1:1">1:1</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase">Loại thẻ VIP</label>
            <select className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none focus:ring-2 focus:ring-orange-500" value={formData.vipType} onChange={(e) => setFormData({...formData, vipType: e.target.value})}>
              <option value="VIP 1">VIP 1</option>
              <option value="VIP 2">VIP 2</option>
              <option value="Visa">Visa</option>
              <option value="Ưu Tiên">Ưu Tiên</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase">Giá trị thẻ (VNĐ)</label>
            <input type="number" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-black text-orange-600 text-lg outline-none" value={formData.price} onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase">Ngày cấp</label>
            <input type="date" className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 font-bold outline-none" value={formData.issuedDate} onChange={(e) => setFormData({...formData, issuedDate: e.target.value})} />
          </div>

          <div className="md:col-span-2 flex gap-4 mt-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 font-black text-slate-400 uppercase tracking-widest">Hủy bỏ</button>
            <button type="submit" className="flex-1 py-4 bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-orange-900/20 hover:bg-orange-700 flex items-center justify-center gap-3">
              <Save size={20} /> Lưu thẻ VIP
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const VipManager: React.FC = () => {
  const { vipMembers, addVipMember, updateVipMember, deleteVipMember } = useVipStore();
  const { addRevenue, updateRevenueBySource, deleteRevenueBySource } = useRevenueStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<VipMember | null>(null);

  const handleSave = (member: VipMember) => {
    const revenueDate = member.issuedDate;
    const [year, month] = revenueDate.split('-');
    
    if (editingMember) {
      updateVipMember(member);
      updateRevenueBySource(member.id, member.price);
    } else {
      addVipMember(member);
      addRevenue({
        id: `rev-${Date.now()}`,
        sourceId: member.id,
        source: "VIP",
        amount: member.price,
        date: revenueDate,
        month: `${year}-${month}`,
        year: year,
        studentName: member.name
      });
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Hành động này sẽ xóa thẻ VIP và trừ doanh thu tương ứng. Bạn chắc chắn?')) {
      deleteVipMember(id);
      deleteRevenueBySource(id);
    }
  };

  const filteredVips = useMemo(() => {
    return vipMembers.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [vipMembers, searchTerm]);

  return (
    <div className="space-y-8 p-2 md:p-0">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Tìm theo tên hoặc số điện thoại học viên VIP..." 
            className="w-full pl-12 pr-4 py-4 bg-white rounded-[1.5rem] border border-slate-200 outline-none shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setEditingMember(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-6 py-4 bg-orange-500 text-white rounded-[1.2rem] font-black uppercase text-xs tracking-widest shadow-lg hover:bg-orange-600 transition-all"
        >
          <Plus size={18} /> Cấp thẻ mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredVips.map(member => (
          <VipCard 
            key={member.id} 
            member={member} 
            onEdit={(m) => { setEditingMember(m); setIsModalOpen(true); }}
            onDelete={handleDelete}
          />
        ))}
        {filteredVips.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 italic">Chưa có học viên VIP...</div>}
      </div>

      <VipFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingMember={editingMember}
        onSave={handleSave}
      />
    </div>
  );
};

export default VipManager;
