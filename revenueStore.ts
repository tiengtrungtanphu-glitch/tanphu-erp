
import { create } from 'zustand';
import { RevenueRecord } from './types';

interface RevenueState {
  revenueData: RevenueRecord[];
  addRevenue: (record: RevenueRecord) => void;
  updateRevenueBySource: (sourceId: string, amount: number) => void;
  deleteRevenueBySource: (sourceId: string) => void;
  loadRevenue: () => void;
}

export const useRevenueStore = create<RevenueState>((set) => ({
  revenueData: JSON.parse(localStorage.getItem('revenueData') || '[]'),

  addRevenue: (record) => set((state) => {
    const newData = [...state.revenueData, record];
    localStorage.setItem('revenueData', JSON.stringify(newData));
    return { revenueData: newData };
  }),

  updateRevenueBySource: (sourceId, amount) => set((state) => {
    const newData = state.revenueData.map(r => 
      r.sourceId === sourceId ? { ...r, amount } : r
    );
    localStorage.setItem('revenueData', JSON.stringify(newData));
    return { revenueData: newData };
  }),

  deleteRevenueBySource: (sourceId) => set((state) => {
    const newData = state.revenueData.filter(r => r.sourceId !== sourceId);
    localStorage.setItem('revenueData', JSON.stringify(newData));
    return { revenueData: newData };
  }),

  loadRevenue: () => {
    const data = JSON.parse(localStorage.getItem('revenueData') || '[]');
    set({ revenueData: data });
  }
}));
