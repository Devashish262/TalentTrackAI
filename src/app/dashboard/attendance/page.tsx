
"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";
import type { DayPicker } from "react-day-picker";
import { format, isSameDay, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";

type AttendanceStatus = "Present" | "Leave" | "Absent";

interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: Date;
  status: AttendanceStatus;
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
  // Dev Person's records
  { id: 'att1', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 5)), status: 'Present' },
  { id: 'att2', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 4)), status: 'Present' },
  { id: 'att3', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 3)), status: 'Leave' },
  { id: 'att4', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 2)), status: 'Present' },
  { id: 'att5', userId: '4', userName: 'Dev Person', date: new Date(new Date().setDate(today.getDate() - 1)), status: 'Absent' },
  
  // Team Manager's records
  { id: 'att6', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 5)), status: 'Present' },
  { id: 'att7', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 4)), status: 'Present' },
  { id: 'att8', userId: '3', userName: 'Team Manager', date: new Date(new Date().setDate(today.getDate() - 1)), status: 'Present' },

  // HR Person's records for demo
   { id: 'att9', userId: '2', userName: 'HR Person', date: new Date(new Date().setDate(today.getDate() - 5)), status: 'Present' },
   { id: 'att10', userId: '2', userName: 'HR Person', date: new Date(new Date().setDate(today.getDate() - 2)), status: 'Leave' },
];
// --- End Mock Data ---


const statusStyles: Record<AttendanceStatus, string> = {
  Present: "bg-green-500 text-white dark:bg-green-600 dark:text-white hover:bg-green-600 dark:hover:bg-green-700 border-green-500",
  Leave: "bg-accent text-accent-foreground border-accent",
  Absent: "bg-destructive text-destructive-foreground border-destructive",
};

export default function AttendancePage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(mockInitialAttendance);
  const [viewingRole, setViewingRole] = useState<string>("Employee");
  const [currentUser, setCurrentUser] = useState(mockUsers[3]); // Default to Employee view
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all");
  const { toast } = useToast();
  
  // In a real app, this would come from a user context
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

    const today = startOfDay(new Date());
    const selectedDay = startOfDay(date);
    
    // Prevent marking attendance for future dates
    if (selectedDay > today) {
        toast({ variant: "destructive", title: "Invalid Date", description: "You cannot mark attendance for a future date." });
        return;
    }

    setAttendanceRecords(prev => {
      const existingRecordIndex = prev.findIndex(rec => isSameDay(rec.date, selectedDay) && rec.userId === currentUser.uid);
      if (existingRecordIndex !== -1) {
        const updatedRecords = [...prev];
        updatedRecords[existingRecordIndex].status = status;
        return updatedRecords;
      } else {
        return [...prev, {
          id: `att-${Date.now()}`,
          userId: currentUser.uid,
          userName: currentUser.name,
          date: selectedDay,
          status,
        }];
      }
    });

    toast({
      title: "Attendance Updated",
      description: `You have marked your attendance as "${status}" for ${format(date, "PPP")}.`,
    });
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

  const DayContent = (props: { date: Date }) => {
    const recordsForDay = displayedRecords.filter(rec => isSameDay(rec.date, props.date));
    
    if (recordsForDay.length === 0) return null;
    
    // In employee view, just show one badge
    if (!isManagerOrHr) {
        const myRecord = recordsForDay.find(r => r.userId === currentUser.uid);
        if (!myRecord) return null;
         return (
             <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-full flex justify-center">
                <Badge className={cn("h-auto w-auto px-1.5 text-xs", statusStyles[myRecord.status])}>{myRecord.status}</Badge>
            </div>
          );
    }

    // In manager view, show multiple dots
    return (
      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex space-x-1">
        {recordsForDay.slice(0, 3).map(rec => (
           <div key={rec.id} className={cn("h-1.5 w-1.5 rounded-full", statusStyles[rec.status])} title={`${rec.userName}: ${rec.status}`}></div>
        ))}
         {recordsForDay.length > 3 && <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" title={`+${recordsForDay.length - 3} more`}></div>}
      </div>
    );
  };
  
  const modifiers: DayPicker["modifiers"] = {
    ...displayedRecords.reduce((acc, record) => {
      const dayKey = format(record.date, "yyyy-MM-dd");
      if (!acc[dayKey]) acc[dayKey] = [];
      acc[dayKey].push(record.date);
      return acc;
    }, {} as Record<string, Date[]>)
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
              modifiers={modifiers}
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
                  <p>Your status for this day is: <Badge className={cn(statusStyles[selectedDayRecord.status])}>{selectedDayRecord.status}</Badge></p>
                ) : (
                  <p className="text-sm text-muted-foreground">You have not marked your attendance for this day.</p>
                )}
                 <div className="flex flex-col space-y-2">
                    <Button onClick={() => handleMarkAttendance("Present")} disabled={!date}>Mark as Present</Button>
                    <Button onClick={() => handleMarkAttendance("Leave")} variant="secondary" disabled={!date}>Request Leave</Button>
                 </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h4 className="font-medium">Records for {date ? format(date, "PPP") : "..."}</h4>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                    {date && displayedRecords.filter(r => isSameDay(r.date, date)).length > 0 ? (
                      displayedRecords.filter(r => isSameDay(r.date, date)).map(rec => (
                        <div key={rec.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback><User size={16} /></AvatarFallback>
                                </Avatar>
                                <span className="text-sm">{rec.userName}</span>
                            </div>
                            <Badge className={cn(statusStyles[rec.status])}>{rec.status}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No records for this day.</p>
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

    