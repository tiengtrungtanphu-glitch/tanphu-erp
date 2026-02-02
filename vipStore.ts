
import { create } from 'zustand';
import { VipMember } from './types';

interface VipState {
  vipMembers: VipMember[];
  addVipMember: (member: VipMember) => void;
  updateVipMember: (member: VipMember) => void;
  deleteVipMember: (id: string) => void;
}

const getStorage = (): VipMember[] => {
  try {
    const saved = localStorage.getItem('vipMembers');
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
};

const saveStorage = (data: VipMember[]) => {
  localStorage.setItem('vipMembers', JSON.stringify(data));
};

export const useVipStore = create<VipState>((set) => ({
  vipMembers: getStorage(),
  
  addVipMember: (member) => set((state) => {
    const newData = [...state.vipMembers, member];
    saveStorage(newData);
    return { vipMembers: newData };
  }),

  updateVipMember: (member) => set((state) => {
    const newData = state.vipMembers.map(m => m.id === member.id ? member : m);
    saveStorage(newData);
    return { vipMembers: newData };
  }),

  deleteVipMember: (id) => set((state) => {
    const newData = state.vipMembers.filter(m => m.id !== id);
    saveStorage(newData);
    return { vipMembers: newData };
  })
}));
