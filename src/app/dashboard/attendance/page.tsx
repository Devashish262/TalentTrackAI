
"use client";

import { useState, useMemo, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Check, X } from "lucide-react";
import type { DayPicker, DayContentProps } from "react-day-picker";
import { format, isSameDay, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";

type AttendanceStatus = "Present" | "Leave" | "Absent";

interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: Date;
  status: AttendanceStatus | 'Unmarked'; // The final, verified status
  pendingStatus?: AttendanceStatus; // What the employee submitted
  verified: boolean;
}

// --- Mock Data ---
const mockUsers = [
  { uid: '1', name: 'Admin User', email: 'admin@example.com', role: 'Management Admin' },
  { uid: '2', name: 'HR Person', email: 'recruiter@example.com', role: 'HR Recruiter' },
  { uid: '3', name: 'Team Manager', email: 'manager@example.com', role: 'Senior Manager' },
  { uid: '4', name: 'Dev Person', email: 'employee@example.com', role: 'Employee' },
];

const today = new Date();
const mockInitialAttendance: AttendanceRecord[] = [
  // --- Verified Records ---
  { id: 'att1', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 5)), status: 'Present', verified: true },
  { id: 'att2', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 4)), status: 'Present', verified: true },
  { id: 'att3', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 3)), status: 'Leave', verified: true },
  { id: 'att4', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 2)), status: 'Present', verified: true },
  { id: 'att5', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 6)), status: 'Absent', verified: true },
  { id: 'att6', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 5)), status: 'Present', verified: true },
  { id: 'att7', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 4)), status: 'Present', verified: true },
  { id: 'att8', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 2)), status: 'Leave', verified: true },
  { id: 'att9', userId: '2', userName: 'HR Person', date: new Date(new Date().setDate(today.getDate() - 5)), status: 'Present', verified: true },
  { id: 'att10', userId: '2', userName: 'HR Person', date: new Date(new Date().setDate(today.getDate() - 1)), status: 'Present', verified: true },

  // --- Pending Records for Today & Yesterday ---
  { id: 'att_pending_1', userId: '4', userName: 'Dev Person', date: today, status: 'Unmarked', pendingStatus: 'Present', verified: false },
  { id: 'att_pending_2', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 1)), status: 'Unmarked', pendingStatus: 'Leave', verified: false },
];
// --- End Mock Data ---


const statusStyles: Record<AttendanceStatus, string> = {
  Present: "bg-green-500 text-white dark:bg-green-600 dark:text-white hover:bg-green-600 dark:hover:bg-green-700 border-transparent",
  Leave: "border-transparent bg-accent text-accent-foreground",
  Absent: "border-transparent bg-destructive text-destructive-foreground",
};

const pendingStyles = "bg-yellow-400/80 text-yellow-900 border-yellow-400 dark:bg-yellow-600/80 dark:text-yellow-100 dark:border-yellow-600";

interface ToastInfo {
    type: 'approved' | 'rejected' | 'submitted';
    userName?: string;
    status?: string;
    date?: Date;
}

export default function AttendancePage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(mockInitialAttendance);
  const [currentUser, setCurrentUser] = useState(mockUsers[3]); // Default to Employee view
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all");
  const [toastInfo, setToastInfo] = useState<ToastInfo | null>(null);

  const { toast } = useToast();
  
    useEffect(() => {
        if (toastInfo) {
            switch(toastInfo.type) {
                case 'approved':
                    toast({ title: "Attendance Approved", description: `${toastInfo.userName}'s status is now '${toastInfo.status}'.` });
                    break;
                case 'rejected':
                    toast({ title: "Attendance Rejected", description: `The pending request for ${toastInfo.userName} has been removed.` });
                    break;
                case 'submitted':
                    if (toastInfo.date) {
                         toast({
                            title: "Attendance Submitted",
                            description: `Your request for "${toastInfo.status}" on ${format(toastInfo.date, "PPP")} is pending approval.`,
                        });
                    }
                    break;
            }
            setToastInfo(null);
        }
    }, [toastInfo, toast]);


  const userRole = useMemo(() => {
    if (typeof window === 'undefined') return 'Employee';
    const storedRole = sessionStorage.getItem("userRole");
    const roleUser = mockUsers.find(u => u.role === storedRole);
    if(roleUser) setCurrentUser(roleUser);
    return storedRole as "Management Admin" | "HR Recruiter" | "Senior Manager" | "Employee";
  }, []);

  const isManagerOrHr = userRole === "Management Admin" || userRole === "HR Recruiter" || userRole === "Senior Manager";

  const handleMarkAttendance = (status: AttendanceStatus) => {
    if (!date) {
      toast({ variant: "destructive", title: "No date selected", description: "Please select a date from the calendar." });
      return;
    }

    const selectedDay = startOfDay(date);
    
    if (selectedDay > startOfDay(new Date())) {
        toast({ variant: "destructive", title: "Invalid Date", description: "You cannot mark attendance for a future date." });
        return;
    }

    setAttendanceRecords(prev => {
      const existingRecordIndex = prev.findIndex(rec => isSameDay(rec.date, selectedDay) && rec.userId === currentUser.uid);
      if (existingRecordIndex !== -1) {
        const updatedRecords = [...prev];
        const existingRecord = updatedRecords[existingRecordIndex];
        if(!existingRecord.verified) {
           existingRecord.pendingStatus = status;
        } else {
             toast({ variant: "destructive", title: "Attendance Locked", description: "This record has already been verified by management." });
        }
        return updatedRecords;
      } else {
        return [...prev, {
          id: `att-${Date.now()}`,
          userId: currentUser.uid,
          userName: currentUser.name,
          date: selectedDay,
          status: 'Unmarked',
          pendingStatus: status,
          verified: false,
        }];
      }
    });

    setToastInfo({ type: 'submitted', status: status, date: date });
  };

  const handleVerification = (recordId: string, action: 'approve' | 'reject') => {
     setAttendanceRecords(prev => prev.map(rec => {
        if (rec.id === recordId) {
            if (action === 'approve' && rec.pendingStatus) {
                setToastInfo({ type: 'approved', userName: rec.userName, status: rec.pendingStatus });
                return { ...rec, status: rec.pendingStatus, pendingStatus: undefined, verified: true };
            } else { // Reject
                setToastInfo({ type: 'rejected', userName: rec.userName });
                return { ...rec, pendingStatus: undefined };
            }
        }
        return rec;
     }).filter(rec => rec.status !== 'Unmarked' || rec.pendingStatus !== undefined)); // Clean up empty records
  };

  const displayedRecords = useMemo(() => {
    if (isManagerOrHr) {
      if (selectedEmployeeId === "all") {
        return attendanceRecords;
      }
      return attendanceRecords.filter(rec => rec.userId === selectedEmployeeId);
    }
    return attendanceRecords.filter(rec => rec.userId === currentUser.uid);
  }, [attendanceRecords, isManagerOrHr, selectedEmployeeId, currentUser.uid]);
  
  const pendingForDay = useMemo(() => {
    if (!date || !isManagerOrHr) return [];
    return attendanceRecords.filter(r => isSameDay(r.date, date) && r.pendingStatus && !r.verified);
  }, [date, attendanceRecords, isManagerOrHr]);


  const DayContent = (props: DayContentProps) => {
    const recordsForDay = displayedRecords.filter(rec => isSameDay(rec.date, props.date));
    
    if (recordsForDay.length === 0) return <>{props.dayNumber}</>;
    
    if (!isManagerOrHr) {
        const myRecord = recordsForDay.find(r => r.userId === currentUser.uid);
        if (!myRecord) return <>{props.dayNumber}</>;
        
        let badgeContent = null;

        if (myRecord.pendingStatus && !myRecord.verified) {
             badgeContent = <Badge className={cn("h-auto w-auto px-1.5 py-0 text-[10px] absolute bottom-1 left-1/2 -translate-x-1/2", pendingStyles)}>Pending</Badge>
        } else if (myRecord.status !== 'Unmarked') {
             badgeContent = <Badge className={cn("h-auto w-auto px-1.5 py-0 text-[10px] absolute bottom-1 left-1/2 -translate-x-1/2", statusStyles[myRecord.status])}>{myRecord.status}</Badge>
        }

        return <>{props.dayNumber}{badgeContent}</>;
    }

    // In manager view, show multiple dots
    const uniqueRecords = recordsForDay.filter(rec => rec.status !== 'Unmarked' || rec.pendingStatus);

    return (
        <>
            {props.dayNumber}
            {uniqueRecords.length > 0 && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex space-x-1">
                    {uniqueRecords.slice(0, 3).map(rec => (
                    <div key={rec.id} className={cn("h-1.5 w-1.5 rounded-full", rec.verified ? statusStyles[rec.status as AttendanceStatus] : pendingStyles)} title={`${rec.userName}: ${rec.pendingStatus ? `Pending ${rec.pendingStatus}`: rec.status}`}></div>
                    ))}
                    {uniqueRecords.length > 3 && <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" title={`+${uniqueRecords.length - 3} more`}></div>}
                </div>
            )}
      </>
    );
  };

  const selectedDayRecord = useMemo(() => {
    if (!date) return null;
    return attendanceRecords.find(rec => isSameDay(rec.date, date) && rec.userId === currentUser.uid);
  }, [date, attendanceRecords, currentUser.uid]);


  return (
    <>
      <PageHeader
        title="Attendance Calendar"
        description={isManagerOrHr ? "View and manage employee attendance." : "Mark your attendance and request leave."}
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
           <CardHeader>
            {isManagerOrHr && (
              <div className="flex items-center justify-between mb-4">
                  <CardTitle className="font-headline">Team Calendar</CardTitle>
                  <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select Employee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Employees</SelectItem>
                      {mockUsers.filter(u => u.role === 'Employee' || u.role === 'Senior Manager').map(user => (
                         <SelectItem key={user.uid} value={user.uid}>{user.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
              </div>
            )}
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="p-0"
              components={{
                DayContent: DayContent,
              }}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">
              {date ? format(date, "PPP") : "Select a day"}
            </CardTitle>
            <CardDescription>
                {isManagerOrHr ? "Review attendance for the selected day." : "Log your status for the selected day."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isManagerOrHr ? (
               <div className="space-y-4">
                {selectedDayRecord ? (
                  <div>
                    <p className="text-sm">Your status for this day is: </p>
                    {selectedDayRecord.verified ? (
                      <Badge className={cn("mt-1", statusStyles[selectedDayRecord.status as AttendanceStatus])}>{selectedDayRecord.status}</Badge>
                    ) : selectedDayRecord.pendingStatus ? (
                      <Badge className={cn("mt-1", pendingStyles)}>Pending ({selectedDayRecord.pendingStatus})</Badge>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-1">Not yet marked.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">You have not marked your attendance for this day.</p>
                )}
                 <div className="flex flex-col space-y-2 pt-4 border-t">
                    <Button onClick={() => handleMarkAttendance("Present")} disabled={!date || selectedDayRecord?.verified}>Mark as Present</Button>
                    <Button onClick={() => handleMarkAttendance("Leave")} variant="secondary" disabled={!date || selectedDayRecord?.verified}>Request Leave</Button>
                 </div>
              </div>
            ) : (
              <div className="space-y-4">
                 {/* Manager view: Pending approvals */}
                {pendingForDay.length > 0 && (
                   <div className="space-y-3">
                     <h4 className="font-medium text-amber-600 dark:text-amber-500">Pending Approvals</h4>
                     {pendingForDay.map(rec => (
                        <div key={`pending-${rec.id}`} className="flex items-center justify-between p-2 bg-muted rounded-md">
                             <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8"><AvatarFallback><User size={16} /></AvatarFallback></Avatar>
                                <div>
                                    <p className="text-sm font-medium">{rec.userName}</p>
                                    <p className="text-xs text-muted-foreground">Wants to mark as <span className="font-semibold">{rec.pendingStatus}</span></p>
                                </div>
                             </div>
                             <div className="flex gap-1">
                                <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600 hover:bg-green-100" onClick={() => handleVerification(rec.id, 'approve')}><Check size={16} /></Button>
                                <Button size="icon" variant="ghost" className="h-7 w-7 text-red-600 hover:bg-red-100" onClick={() => handleVerification(rec.id, 'reject')}><X size={16} /></Button>
                             </div>
                        </div>
                     ))}
                   </div>
                )}
                
                <h4 className="font-medium pt-4 border-t">Verified Records</h4>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                    {date && displayedRecords.filter(r => isSameDay(r.date, date) && r.verified).length > 0 ? (
                      displayedRecords.filter(r => isSameDay(r.date, date) && r.verified).map(rec => (
                        <div key={rec.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8"><AvatarFallback><User size={16} /></AvatarFallback></Avatar>
                                <span className="text-sm">{rec.userName}</span>
                            </div>
                            <Badge className={cn(statusStyles[rec.status as AttendanceStatus])}>{rec.status}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No verified records for this day.</p>
                    )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

    