export type Employee = {
  uid: string;
  id: string; // id is the same as uid for employees from users collection
  name?: string;
  email: string;
  role: string;
  title?: string;
  department?: string;
  avatar?: string;
};

export type Candidate = {
  id: string;
  name: string;
  status: "Pending" | "Interviewing" | "Offered" | "Rejected";
  role: string;
};

export type AttendanceStatus = "Present" | "Leave" | "Absent";

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: string; // ISO string
  status: AttendanceStatus | 'Unmarked';
  pendingStatus?: AttendanceStatus | null;
  verified: boolean;
}

export interface PayrollRecord {
    id: string;
    employeeId: string;
    employeeName: string;
    payPeriod: string;
    amount: number;
    status: 'Paid' | 'Pending' | 'Failed';
}

export interface OpenPosition {
    id: string;
    name: string;
    department: string;
}

export interface PerformanceRecord {
  id: string;
  employeeId: string;
  taskCompletionRate: number;
  feedbackScore: number;
  deadlinesMissed: number;
  attendanceRate: number;
  managerNotes: string;
  projectOutcomes: string;
}
