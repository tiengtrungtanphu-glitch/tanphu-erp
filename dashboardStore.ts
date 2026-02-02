
import { create } from 'zustand';
import { useRevenueStore } from './revenueStore';
import { useVipStore } from './vipStore';
import { useStore } from './store';

interface DashboardStats {
  totalRevenue: number;
  vipRevenue: number;
  monthlyRevenue: Record<string, number>;
  yearlyRevenue: Record<string, number>;
}

interface DashboardState {
  getStats: () => DashboardStats;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  getStats: () => {
    const { revenueData } = useRevenueStore.getState();
    const { vipMembers } = useVipStore.getState();
    const { students } = useStore.getState();

    const stats: DashboardStats = {
      totalRevenue: 0,
      vipRevenue: 0,
      monthlyRevenue: {},
      yearlyRevenue: {},
    };

    revenueData.forEach(r => {
      stats.totalRevenue += r.amount;
      if (r.source === 'VIP') stats.vipRevenue += r.amount;

      // Nhóm theo tháng
      stats.monthlyRevenue[r.month] = (stats.monthlyRevenue[r.month] || 0) + r.amount;
      // Nhóm theo năm
      stats.yearlyRevenue[r.year] = (stats.yearlyRevenue[r.year] || 0) + r.amount;
    });

    return stats;
  }
}));
