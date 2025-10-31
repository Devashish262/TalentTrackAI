

import type { Employee, PerformanceRecord, PayrollRecord, AttendanceRecord, Candidate, OpenPosition } from '@/lib/types';
import { startOfToday, subDays } from 'date-fns';

export const mockUsers: Employee[] = [
  { uid: '1', name: 'Admin User', email: 'admin@example.com', role: 'Management Admin', title: 'CEO', department: 'Management', avatar: 'https://picsum.photos/seed/1/40/40' },
  { uid: '2', name: 'HR Person', email: 'recruiter@example.com', role: 'HR Recruiter', title: 'Recruiter', department: 'Human Resources', avatar: 'https://picsum.photos/seed/2/40/40' },
  { uid: '3', name: 'Team Manager', email: 'manager@example.com', role: 'Senior Manager', title: 'Engineering Manager', department: 'Engineering', avatar: 'https://picsum.photos/seed/3/40/40' },
  { uid: '4', name: 'Dev Person', email: 'employee@example.com', role: 'Employee', title: 'Software Engineer', department: 'Engineering', avatar: 'https://picsum.photos/seed/4/40/40' },
  { uid: '5', name: 'Test Candidate', email: 'candidate@example.com', role: 'Candidate', title: 'Applicant', department: 'N/A', avatar: 'https://picsum.photos/seed/5/40/40' },
  { uid: '6', name: 'Grace Hopper', email: 'grace.hopper@example.com', role: 'Employee', title: 'QA Tester', department: 'Engineering', avatar: 'https://picsum.photos/seed/6/40/40' },
  { uid: '7', name: 'Alan Turing', email: 'alan.turing@example.com', role: 'Employee', title: 'Designer', department: 'Design', avatar: 'https://picsum.photos/seed/7/40/40' },
];

export const mockEmployees: Employee[] = mockUsers.filter(u => u.role !== 'Candidate');

export let mockCandidates: Candidate[] = [
  { id: "CAND-001", name: "Alice Johnson", email: "alice.j@example.com", status: "Shortlisted", role: "Candidate", vacancy: "Senior React Developer", experience: 5, avatar: "https://picsum.photos/seed/cand1/40/40" },
  { id: "CAND-002", name: "Bob Williams", email: "bob.w@example.com", status: "Application Received", role: "Candidate", vacancy: "Senior React Developer", experience: 4, avatar: "https://picsum.photos/seed/cand2/40/40" },
  { id: "CAND-003", name: "Charlie Brown", email: "charlie.b@example.com", status: "Application Received", role: "Candidate", vacancy: "UX Designer", experience: 3, avatar: "https://picsum.photos/seed/cand3/40/40" },
  { id: "CAND-004", name: "Diana Miller", email: "diana.m@example.com", status: "Rejected", role: "Candidate", vacancy: "Senior React Developer", experience: 6, avatar: "https://picsum.photos/seed/cand4/40/40" },
  { id: "CAND-005", name: "Ethan Davis", email: "ethan.d@example.com", status: "Application Received", role: "Candidate", vacancy: "Product Manager", experience: 7, avatar: "https://picsum.photos/seed/cand5/40/40" },
  { id: "CAND-006", name: "Fiona Garcia", email: "fiona.g@example.com", status: "Interviewing", role: "Candidate", vacancy: "Data Scientist", experience: 4, avatar: "https://picsum.photos/seed/cand6/40/40" },
  { id: "CAND-007", name: "George Clark", email: "george.c@example.com", status: "Offered", role: "Candidate", vacancy: "DevOps Engineer", experience: 8, avatar: "https://picsum.photos/seed/cand7/40/40" },
  { id: "CAND-008", name: "Hannah Rodriguez", email: "hannah.r@example.com", status: "Application Received", role: "Candidate", vacancy: "UX Designer", experience: 2, avatar: "https://picsum.photos/seed/cand8/40/40" },
  { id: "CAND-009", name: "Ian Smith", email: "ian.s@example.com", status: "Shortlisted", role: "Candidate", vacancy: "Senior React Developer", experience: 7, avatar: "https://picsum.photos/seed/cand9/40/40" },
  { id: "CAND-010", name: "Jane Wilson", email: "jane.w@example.com", status: "Rejected", role: "Candidate", vacancy: "Product Manager", experience: 5, avatar: "https://picsum.photos/seed/cand10/40/40" },
  { id: "CAND-011", name: "Kevin Brown", email: "kevin.b@example.com", status: "Application Received", role: "Candidate", vacancy: "Data Scientist", experience: 3, avatar: "https://picsum.photos/seed/cand11/40/40" },
  { id: "CAND-012", name: "Laura Taylor", email: "laura.t@example.com", status: "Interviewing", role: "Candidate", vacancy: "UX Designer", experience: 5, avatar: "https://picsum.photos/seed/cand12/40/40" },
  { id: "CAND-013", name: "Mike Anderson", email: "mike.a@example.com", status: "Application Received", role: "Candidate", vacancy: "Senior React Developer", experience: 3, avatar: "https://picsum.photos/seed/cand13/40/40" },
  { id: "CAND-014", name: "Nancy Moore", email: "nancy.m@example.com", status: "Application Received", role: "Candidate", vacancy: "DevOps Engineer", experience: 6, avatar: "https://picsum.photos/seed/cand14/40/40" },
  { id: "CAND-015", name: "Oliver King", email: "oliver.k@example.com", status: "Shortlisted", role: "Candidate", vacancy: "Product Manager", experience: 9, avatar: "https://picsum.photos/seed/cand15/40/40" },
  { id: "CAND-016", name: "Pam Hall", email: "pam.h@example.com", status: "Application Received", role: "Candidate", vacancy: "Senior React Developer", experience: 2, avatar: "https://picsum.photos/seed/cand16/40/40" },
  { id: "CAND-017", name: "Quincy Adams", email: "quincy.a@example.com", status: "Application Received", role: "Candidate", vacancy: "Data Scientist", experience: 5, avatar: "https://picsum.photos/seed/cand17/40/40" },
];


const today = startOfToday();
export let mockInitialAttendance: AttendanceRecord[] = [
  // --- Verified Records for different users ---
  { id: 'att_today1', userId: '6', userName: 'Grace Hopper', date: today, status: 'Present', verified: true },
  { id: 'att_today2', userId: '7', userName: 'Alan Turing', date: today, status: 'Absent', verified: true },
  { id: 'att_today3', userId: '3', userName: 'Team Manager', date: today, status: 'Leave', verified: true },
  
  // Previous days
  { id: 'att1', userId: '4', userName: 'Dev Person', date: subDays(today, 5), status: 'Present', verified: true },
  { id: 'att2', userId: '6', userName: 'Grace Hopper', date: subDays(today, 4), status: 'Present', verified: true },
  { id: 'att3', userId: '3', userName: 'Team Manager', date: subDays(today, 3), status: 'Leave', verified: true },
  { id: 'att4', userId: '2', userName: 'HR Person', date: subDays(today, 2), status: 'Present', verified: true },

  // --- Pending Records ---
  { id: 'att_pending_1', userId: '4', userName: 'Dev Person', date: subDays(today, 1), status: 'Unmarked', pendingStatus: 'Present', verified: false },
];


export let mockPayrollData: PayrollRecord[] = [
    { id: 'pay1', employeeId: '4', employeeName: 'Dev Person', payPeriod: '2024-05-01 to 2024-05-31', amount: 5000, status: 'Paid' },
    { id: 'pay2', employeeId: '4', employeeName: 'Dev Person', payPeriod: '2024-04-01 to 2024-04-30', amount: 4950, status: 'Paid' },
    { id: 'pay3', employeeId: '3', employeeName: 'Team Manager', payPeriod: '2024-05-01 to 2024-05-31', amount: 7500, status: 'Paid' },
    { id: 'pay4', employeeId: '2', employeeName: 'HR Person', payPeriod: '2024-05-01 to 2024-05-31', amount: 6000, status: 'Paid' },
    { id: 'pay5', employeeId: '1', employeeName: 'Admin User', payPeriod: '2024-05-01 to 2024-05-31', amount: 9000, status: 'Paid' },
];

export let mockOpenPositions: OpenPosition[] = [
    { id: 'pos1', name: 'Senior React Developer', department: 'Engineering' },
    { id: 'pos2', name: 'UX Designer', department: 'Design' },
    { id: 'pos3', name: 'Product Manager', department: 'Product' },
    { id: 'pos4', name: 'Data Scientist', department: 'Data' },
    { id: 'pos5', name: 'DevOps Engineer', department: 'Engineering' },
];

export let mockPerformanceRecords: PerformanceRecord[] = [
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
