

export type Employee = {
  uid: string;
  name?: string;
  email: string;
  role: string;
  title?: string;
  department?: string;
  avatar?: string;
  feedback?: string;
};

export type Candidate = {
  id: string;
  name: string;
  email: string;
  status: "Application Received" | "Shortlisted" | "Interviewing" | "Offered" | "Rejected";
  role: string;
  vacancy: string;
  experience: number; // years
  avatar: string;
};

export type AttendanceStatus = "Present" | "Leave" | "Absent";

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: Date; // Changed to Date object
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

