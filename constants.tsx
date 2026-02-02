
import { Student, Teacher, ClassSession, Transaction } from './types';

export const INITIAL_STUDENTS: Student[] = [
  { 
    id: 's-1', 
    name: 'Nguyễn Văn An', 
    phone: '0901234567', 
    classId: 'c-1', 
    level: 'Sơ cấp 1', 
    tuitionStatus: 'Paid', 
    registrationDate: '2024-01-10', 
    status: 'active', 
    isVip: false,
    paymentHistory: [
      { id: 'p1', date: '2024-05-01', amount: 2500000, classId: 'c-1', className: 'Hoa Ngữ Giao Tiếp 1' }
    ]
  },
  { 
    id: 's-2', 
    name: 'Trần Thị Bình', 
    phone: '0907654321', 
    classId: 'c-1', 
    level: 'Sơ cấp 1', 
    tuitionStatus: 'Unpaid', 
    registrationDate: '2024-02-15', 
    status: 'active', 
    isVip: false,
    paymentHistory: []
  },
];

export const INITIAL_TEACHERS: Teacher[] = [
  { 
    id: 't-1', 
    code: 'GV001', 
    name: 'Vương Tiểu Long', 
    avatar: 'https://i.pravatar.cc/150?u=t-1',
    level: 'HSK 6', 
    bankAccount: '123456789', 
    bankName: 'Vietcombank', 
    baseSalary: 5000000,
    rates: { basic: 150000, communication: 180000, hsk: 250000 },
    teachingHours: { basic: 40, communication: 0, hsk: 10 },
    bonus: 500000, 
    status: 'Active', 
    paymentStatus: 'Unpaid'
  }
];

export const INITIAL_CLASSES: ClassSession[] = [
  { 
    id: 'c-1', 
    code: 'K51',
    name: 'Hoa Ngữ Giao Tiếp 1', 
    type: 'communication',
    tuitionFee: 2500000,
    teacherRate: 150000,
    teacherId: 't-1', 
    startTime: '18:00', 
    endTime: '19:30', 
    days: ['Thứ 2', 'Thứ 4', 'Thứ 6'], 
    room: 'Phòng 102', 
    location: 'Cơ sở 125 Lê Thiệt, Tân Phú',
    level: 'Giao tiếp', 
    totalSessions: 24,
    isActive: true
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  { 
    id: 'tr-1', 
    type: 'income', 
    category: 'Học phí', 
    amount: 2500000, 
    date: '2024-05-01', 
    description: 'Học phí: Nguyễn Văn An - Khóa COMMUNICATION - Lớp K51 - Cơ sở 125 Lê Thiệt, Tân Phú',
    studentId: 's-1',
    classId: 'c-1',
    location: 'Cơ sở 125 Lê Thiệt, Tân Phú'
  },
  { 
    id: 'tr-2', 
    type: 'expense', 
    category: 'Tiền thuê mặt bằng', 
    amount: 15000000, 
    date: '2024-05-01', 
    description: 'Thuê mặt bằng tháng 5 - Cơ sở 125 Lê Thiệt' 
  }
];
