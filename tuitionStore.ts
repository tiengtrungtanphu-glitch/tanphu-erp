
import { create } from 'zustand';
import { TuitionRecord } from './types';

interface TuitionState {
  tuitionRecords: TuitionRecord[];
  addTuition: (record: TuitionRecord) => void;
  updateTuition: (record: TuitionRecord) => void;
  deleteTuition: (id: string) => void;
  setTuitionRecords: (records: TuitionRecord[]) => void;
}

const getStorage = () => {
  const saved = localStorage.getItem('tuitionData');
  return saved ? JSON.parse(saved) : [];
};

export const useTuitionStore = create<TuitionState>((set) => ({
  tuitionRecords: getStorage(),
  
  addTuition: (record) => set((state) => {
    const newData = [...state.tuitionRecords, record];
    localStorage.setItem('tuitionData', JSON.stringify(newData));
    return { tuitionRecords: newData };
  }),

  updateTuition: (record) => set((state) => {
    const newData = state.tuitionRecords.map(item => item.id === record.id ? record : item);
    localStorage.setItem('tuitionData', JSON.stringify(newData));
    return { tuitionRecords: newData };
  }),

  deleteTuition: (id) => set((state) => {
    const newData = state.tuitionRecords.filter(item => item.id !== id);
    localStorage.setItem('tuitionData', JSON.stringify(newData));
    return { tuitionRecords: newData };
  }),

  setTuitionRecords: (records) => {
    localStorage.setItem('tuitionData', JSON.stringify(records));
    set({ tuitionRecords: records });
  }
}));
