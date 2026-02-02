
import { create } from 'zustand';
import { Student, Teacher, ClassSession, Transaction, AttendanceRecord, TabType, PaymentLog } from './types';
import { INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_CLASSES, INITIAL_TRANSACTIONS } from './constants';

interface ERPState {
  activeTab: TabType;
  students: Student[];
  teachers: Teacher[];
  classes: ClassSession[];
  transactions: Transaction[];
  attendance: AttendanceRecord[];
  
  setActiveTab: (tab: TabType) => void;
  
  addStudent: (student: Student) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  
  addClass: (cls: ClassSession) => void;
  updateClass: (cls: ClassSession) => void;
  deleteClass: (id: string) => void;
  
  addTeacher: (teacher: Teacher) => void;
  updateTeacher: (teacher: Teacher) => void;
  deleteTeacher: (id: string) => void;
  
  addTransaction: (tx: Transaction) => void;
  
  recordAttendance: (record: AttendanceRecord) => void;
  deleteAttendance: (id: string) => void;
  
  addTuitionPayment: (studentId: string, classId: string, amount: number, date: string, note: string) => void;
  
  setAllData: (data: any) => void;
}

const getStorage = (key: string, fallback: any) => {
  const saved = localStorage.getItem(key);
  return saved ? JSON.parse(saved) : fallback;
};

const saveStorage = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const useStore = create<ERPState>((set) => ({
  activeTab: 'dashboard',
  students: getStorage('tp_students', INITIAL_STUDENTS),
  teachers: getStorage('tp_teachers', INITIAL_TEACHERS),
  classes: getStorage('tp_classes', INITIAL_CLASSES),
  transactions: getStorage('tp_transactions', INITIAL_TRANSACTIONS),
  attendance: getStorage('tp_attendance', []),

  setActiveTab: (tab) => set({ activeTab: tab }),

  addStudent: (s) => set((state) => {
    const newData = [...state.students, s];
    saveStorage('tp_students', newData);
    return { students: newData };
  }),

  updateStudent: (s) => set((state) => {
    const newData = state.students.map(item => item.id === s.id ? s : item);
    saveStorage('tp_students', newData);
    return { students: newData };
  }),

  deleteStudent: (id) => set((state) => {
    const newData = state.students.filter(s => s.id !== id);
    saveStorage('tp_students', newData);
    return { students: newData };
  }),

  addClass: (c) => set((state) => {
    const newData = [...state.classes, c];
    saveStorage('tp_classes', newData);
    return { classes: newData };
  }),

  updateClass: (c) => set((state) => {
    const newData = state.classes.map(item => item.id === c.id ? c : item);
    saveStorage('tp_classes', newData);
    return { classes: newData };
  }),

  deleteClass: (id) => set((state) => {
    const newData = state.classes.filter(c => c.id !== id);
    saveStorage('tp_classes', newData);
    return { classes: newData };
  }),

  addTeacher: (t) => set((state) => {
    const newData = [...state.teachers, t];
    saveStorage('tp_teachers', newData);
    return { teachers: newData };
  }),

  updateTeacher: (t) => set((state) => {
    const newData = state.teachers.map(item => item.id === t.id ? t : item);
    saveStorage('tp_teachers', newData);
    return { teachers: newData };
  }),

  deleteTeacher: (id) => set((state) => {
    const newData = state.teachers.filter(t => t.id !== id);
    saveStorage('tp_teachers', newData);
    return { teachers: newData };
  }),

  addTransaction: (tx) => set((state) => {
    const newData = [...state.transactions, tx];
    saveStorage('tp_transactions', newData);
    return { transactions: newData };
  }),

  recordAttendance: (r) => set((state) => {
    // Xóa bản ghi cũ nếu trùng ngày và lớp
    const filteredAttendance = state.attendance.filter(a => !(a.date === r.date && a.classId === r.classId));
    const newAttendance = [...filteredAttendance, r];
    
    let updatedStudents = state.students;
    
    // Nếu trạng thái là 'attended', cập nhật số buổi học cho học viên
    if (r.status === 'attended') {
      updatedStudents = state.students.map(s => {
        if (s.classId === r.classId) {
          const currentAttended = s.sessionsAttended || 0;
          return { ...s, sessionsAttended: currentAttended + 1 };
        }
        return s;
      });
    }

    saveStorage('tp_attendance', newAttendance);
    saveStorage('tp_students', updatedStudents);
    
    return { 
      attendance: newAttendance,
      students: updatedStudents
    };
  }),

  deleteAttendance: (id) => set((state) => {
    const newData = state.attendance.filter(a => a.id !== id);
    saveStorage('tp_attendance', newData);
    return { attendance: newData };
  }),

  addTuitionPayment: (studentId, classId, amount, date, note) => set((state) => {
    const student = state.students.find(s => s.id === studentId);
    const cls = state.classes.find(c => c.id === classId);
    if (!student || !cls) return state;

    const paymentLog: PaymentLog = {
      id: 'pay-' + Date.now(),
      date,
      amount,
      classId,
      className: cls.name,
      note
    };

    const updatedStudents = state.students.map(s => 
      s.id === studentId 
        ? { ...s, paymentHistory: [...(s.paymentHistory || []), paymentLog], tuitionStatus: 'Paid' } 
        : s
    );

    const transaction: Transaction = {
      id: 'tr-' + Date.now(),
      type: 'income',
      category: 'Học phí',
      amount,
      date,
      description: `Học phí: ${student.name} - Khóa ${cls.type.toUpperCase()} - Lớp ${cls.code} - ${cls.location}`,
      studentId,
      classId,
      location: cls.location
    };

    const updatedTransactions = [...state.transactions, transaction];

    saveStorage('tp_students', updatedStudents);
    saveStorage('tp_transactions', updatedTransactions);

    return { students: updatedStudents, transactions: updatedTransactions };
  }),

  setAllData: (data) => {
    saveStorage('tp_students', data.students || []);
    saveStorage('tp_teachers', data.teachers || []);
    saveStorage('tp_classes', data.classes || []);
    saveStorage('tp_transactions', data.transactions || []);
    saveStorage('tp_attendance', data.attendance || []);
    set({
      students: data.students || [],
      teachers: data.teachers || [],
      classes: data.classes || [],
      transactions: data.transactions || [],
      attendance: data.attendance || []
    });
  }
}));
