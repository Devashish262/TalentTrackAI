
import type { Employee } from "@/app/dashboard/employees/columns";
import type { Candidate } from "@/app/dashboard/recruitment/columns";
import { startOfToday, subDays } from "date-fns";

export const mockUsers: Omit<Employee, "avatar">[] = [
    { uid: '1', name: 'Admin User', email: 'admin@example.com', role: 'Management Admin', title: 'CEO', department: 'Management' },
    { uid: '2', name: 'HR Person', email: 'recruiter@example.com', role: 'HR Recruiter', title: 'Recruiter', department: 'Human Resources' },
    { uid: '3', name: 'Team Manager', email: 'manager@example.com', role: 'Senior Manager', title: 'Engineering Manager', department: 'Engineering' },
    { uid: '4', name: 'Dev Person', email: 'employee@example.com', role: 'Employee', title: 'Software Engineer', department: 'Engineering' },
    { uid: '5', name: 'Test Candidate', email: 'candidate@example.com', role: 'Candidate', title: 'Applicant', department: 'N/A' },
];

export const mockEmployees: Employee[] = mockUsers.filter(u => u.role !== 'Candidate').map(u => ({ ...u, avatar: `https://picsum.photos/seed/${u.uid}/40/40` }));

export const mockCandidates: Omit<Candidate, "rank">[] = [
  {
    id: "CAND-001",
    name: "Alice Johnson",
    score: 95,
    status: "Interviewing",
    role: "Candidate",
  },
  {
    id: "CAND-002",
    name: "Bob Williams",
    score: 92,
    status: "Pending",
    role: "Candidate",
  },
  {
    id: "CAND-003",
    name: "Charlie Brown",
    score: 88,
    status: "Pending",
    role: "Candidate",
  },
  {
    id: "CAND-004",
    name: "Diana Miller",
    score: 85,
    status: "Rejected",
    role: "Candidate",
  },
  {
    id: "CAND-005",
    name: "Ethan Davis",
    score: 81,
    status: "Pending",
    role: "Candidate",
  },
];


type AttendanceStatus = "Present" | "Leave" | "Absent";
export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: Date;
  status: AttendanceStatus | 'Unmarked'; // The final, verified status
  pendingStatus?: AttendanceStatus; // What the employee submitted
  verified: boolean;
}

const today = startOfToday();
export const mockInitialAttendance: AttendanceRecord[] = [
  // --- Verified Records ---
  // Past Days
  { id: 'att1', userId: '4', userName: 'Dev Person', date: subDays(today, 5), status: 'Present', verified: true },
  { id: 'att2', userId: '4', userName: 'Dev Person', date: subDays(today, 4), status: 'Present', verified: true },
  { id: 'att3', userId: '4', userName: 'Dev Person', date: subDays(today, 3), status: 'Leave', verified: true },
  { id: 'att4', userId: '4', userName: 'Dev Person', date: subDays(today, 2), status: 'Present', verified: true },
  
  { id: 'att5', userId: '1', userName: 'Admin User', date: subDays(today, 6), status: 'Present', verified: true },
  
  { id: 'att6', userId: '3', userName: 'Team Manager', date: subDays(today, 5), status: 'Present', verified: true },
  { id: 'att7', userId: '3', userName: 'Team Manager', date: subDays(today, 4), status: 'Present', verified: true },
  { id: 'att8', userId: '3', userName: 'Team Manager', date: subDays(today, 2), status: 'Leave', verified: true },
  
  { id: 'att9', userId: '2', userName: 'HR Person', date: subDays(today, 5), status: 'Present', verified: true },
  
  // Today's verified records
  { id: 'att_today1', userId: '1', userName: 'Admin User', date: today, status: 'Present', verified: true },
  { id: 'att_today2', userId: '2', userName: 'HR Person', date: today, status: 'Absent', verified: true },
  { id: 'att_today3', userId: '3', userName: 'Team Manager', date: today, status: 'Leave', verified: true },

  // --- Pending Records ---
  // Yesterday
  { id: 'att_pending_1', userId: '4', userName: 'Dev Person', date: subDays(today, 1), status: 'Unmarked', pendingStatus: 'Present', verified: false },
  // Today
  { id: 'att_pending_2', userId: '1', userName: 'Admin User', date: today, status: 'Unmarked', pendingStatus: 'Leave', verified: false },
];


export const mockPayrollData = [
    { id: 'pay1', employeeId: '4', employeeName: 'Dev Person', payPeriod: '2024-05-01 to 2024-05-31', amount: 5000, status: 'Paid' },
    { id: 'pay2', employeeId: '4', employeeName: 'Dev Person', payPeriod: '2024-04-01 to 2024-04-30', amount: 4950, status: 'Paid' },
    { id: 'pay3', employeeId: '3', employeeName: 'Team Manager', payPeriod: '2024-05-01 to 2024-05-31', amount: 7500, status: 'Paid' },
    { id: 'pay4', employeeId: '2', employeeName: 'HR Person', payPeriod: '2024-05-01 to 2024-05-31', amount: 6000, status: 'Paid' },
    { id: 'pay5', employeeId: '1', employeeName: 'Admin User', payPeriod: '2024-05-01 to 2024-05-31', amount: 9000, status: 'Paid' },
];

export const mockOpenPositions = [
    { id: 'pos1', name: 'Senior React Developer', department: 'Engineering' },
    { id: 'pos2', name: 'UX Designer', department: 'Design' },
    { id: 'pos3', name: 'Product Manager', department: 'Product' },
    { id: 'pos4', name: 'Data Scientist', department: 'Data' },
    { id: 'pos5', name: 'DevOps Engineer', department: 'Engineering' },
];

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

export const mockPerformanceRecords: PerformanceRecord[] = [
  {
    id: 'perf1',
    employeeId: '1',
    taskCompletionRate: 98,
    feedbackScore: 4.8,
    deadlinesMissed: 0,
    attendanceRate: 99,
    managerNotes: "Leads by example, consistently exceeds expectations. Strategic vision has been instrumental in recent successes.",
    projectOutcomes: "Successfully led the Q2 strategic initiative, resulting in a 15% increase in operational efficiency."
  },
  {
    id: 'perf2',
    employeeId: '2',
    taskCompletionRate: 95,
    feedbackScore: 4.5,
    deadlinesMissed: 1,
    attendanceRate: 97,
    managerNotes: "Excellent recruiter with a strong eye for talent. Has improved time-to-hire by 20%. Could be more proactive in reporting.",
    projectOutcomes: "Filled all critical Q2 roles ahead of schedule. Implemented a new applicant tracking system."
  },
  {
    id: 'perf3',
    employeeId: '3',
    taskCompletionRate: 92,
    feedbackScore: 4.2,
    deadlinesMissed: 2,
    attendanceRate: 98,
    managerNotes: "Strong technical leader and mentor for the team. Project delivery is consistent. Needs to improve delegation and trust in junior members.",
    projectOutcomes: "Delivered Project 'Phoenix' on time. Team cohesion has visibly improved under their leadership."
  },
  {
    id: 'perf4',
    employeeId: '4',
    taskCompletionRate: 88,
    feedbackScore: 3.9,
    deadlinesMissed: 3,
    attendanceRate: 95,
    managerNotes: "Solid technical skills and a great team player. Struggles with time management on complex tasks, leading to some deadline slippage. Eager to learn and grow.",
    projectOutcomes: "Key contributor to the frontend overhaul of the main application. Consistently produces high-quality code."
  }
];


export { type Candidate, type Employee };
