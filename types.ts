
export type TabType = 'dashboard' | 'students' | 'classes' | 'teachers' | 'attendance' | 'finance' | 'vip' | 'tuition' | 'settings';

export interface RevenueRecord {
  id: string;
  sourceId: string;
  source: "VIP" | "Tuition" | "Other";
  amount: number;
  date: string;           
  month: string;          
  year: string;           
  studentName: string;
}

export interface VipMember {
  id: string;
  name: string;
  phone: string;
  className: string;
  vipType: string;
  price: number;
  issuedDate: string;
  expireDate: string;
  notes: string;
}

export interface PaymentInfo {
  amount: number;
  paidDate: string;
  nextDueDate: string;
  totalSessions: number;
  attendedSessions: number;
  status: 'paid' | 'pending' | 'overdue';
  note?: string;
  scheduleType?: "246" | "357";
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  classId: string;
  status: 'active' | 'graduated' | 'dropped';
  isVip: boolean;
  level?: string;
  email?: string;
  joinDate?: string;
  registrationDate?: string;
  tuitionStatus?: 'Paid' | 'Unpaid' | 'Partial' | string;
  payment?: PaymentInfo;
  paymentHistory: any[];
  sessionsAttended?: number;
  totalSessions?: number;
  tuitionHistory?: any[];
}

export interface Teacher {
  id: string;
  code: string;
  name: string;
  avatar?: string;
  baseSalary: number;
  bankAccount: string;
  bankName: string;
  rates: { basic: number; communication: number; hsk: number; };
  teachingHours: { basic: number; communication: number; hsk: number; };
  bonus: number;
  level?: string;
  status?: string;
  paymentStatus?: 'Paid' | 'Unpaid' | string;
  paidDate?: string;
}

export interface ClassSession {
  id: string;
  code: string;
  name: string;
  type: 'hsk' | 'communication' | 'one-one' | 'intensive';
  tuitionFee: number;
  teacherRate: number;
  startTime: string;
  endTime: string;
  days: string[];
  room: string; 
  location: string;
  totalSessions: number;
  teacherId: string;
  isActive: boolean;
  level?: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  description: string;
  studentId?: string;
  classId?: string;
  teacherId?: string;
  location?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  classId: string;
  teacherId: string;
  status: 'attended' | 'late' | 'absent' | 'absent-no-reason';
}

export interface PaymentLog {
  id: string;
  date: string;
  amount: number;
  classId: string;
  className: string;
  note: string;
}

export interface TuitionRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  tuitionAmount: number;
  paidDate: string;
  nextDueDate: string;
  totalSessions: number;
  attendedSessions: number;
  scheduleType: "246" | "357";
  note?: string;
}
