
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
import type { DayContentProps } from "react-day-picker";
import { format, isSameDay, startOfDay } from "date-fns";
import { cn } from "@/lib/utils";
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase";
import { collection, doc, where, query } from 'firebase/firestore';
import type { AttendanceRecord, Employee, AttendanceStatus } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("all");
  const [toastInfo, setToastInfo] = useState<ToastInfo | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedEmployeeDetails, setSelectedEmployeeDetails] = useState<Employee | null>(null);

  const { toast } = useToast();
  const firestore = useFirestore();
  const { user: authUser } = useUser();
  const { data: currentUser, isLoading: isCurrentUserLoading } = useDoc<Employee>(
    useMemoFirebase(() => (firestore && authUser) ? doc(firestore, 'users', authUser.uid) : null, [firestore, authUser])
  );

  const attendanceCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'attendance');
  }, [firestore]);

  const { data: allAttendanceRecords } = useCollection<AttendanceRecord>(attendanceCollectionRef);
  const { data: allUsers } = useCollection<Employee>(useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]));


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

  const userRole = currentUser?.role;
  const isManagerOrHr = userRole === "Management Admin" || userRole === "HR Recruiter" || userRole === "Senior Manager";

  const handleMarkAttendance = (status: AttendanceStatus) => {
    if (!date || !currentUser || !firestore) {
      toast({ variant: "destructive", title: "No date selected", description: "Please select a date from the calendar." });
      return;
    }

    const selectedDay = startOfDay(date);
    
    if (selectedDay > startOfDay(new Date())) {
        toast({ variant: "destructive", title: "Invalid Date", description: "You cannot mark attendance for a future date." });
        return;
    }

    const existingRecord = allAttendanceRecords?.find(rec => isSameDay(new Date(rec.date), selectedDay) && rec.userId === currentUser.uid);

    if (existingRecord) {
      if (!existingRecord.verified) {
        const docRef = doc(firestore, 'attendance', existingRecord.id);
        updateDocumentNonBlocking(docRef, { pendingStatus: status });
      } else {
        toast({ variant: "destructive", title: "Attendance Locked", description: "This record has already been verified by management." });
      }
    } else {
      const newRecord: Omit<AttendanceRecord, 'id'> = {
        userId: currentUser.uid,
        userName: currentUser.name || currentUser.email,
        date: selectedDay.toISOString(),
        status: 'Unmarked',
        pendingStatus: status,
        verified: false,
      };
      addDocumentNonBlocking(collection(firestore, 'attendance'), newRecord);
    }
    
    setToastInfo({ type: 'submitted', status: status, date: date });
  };

  const handleVerification = (recordId: string, action: 'approve' | 'reject') => {
     if (!firestore || !allAttendanceRecords) return;
     const record = allAttendanceRecords.find(r => r.id === recordId);
     if (!record) return;

     const docRef = doc(firestore, 'attendance', recordId);

      if (action === 'approve' && record.pendingStatus) {
          updateDocumentNonBlocking(docRef, {
            status: record.pendingStatus,
            pendingStatus: null, // Firestore doesn't store undefined, use null
            verified: true,
          });
          setToastInfo({ type: 'approved', userName: record.userName, status: record.pendingStatus });
      } else { // Reject
          updateDocumentNonBlocking(docRef, {
            pendingStatus: null,
          });
          setToastInfo({ type: 'rejected', userName: record.userName });
      }
  };
  
  const handleViewEmployeeDetails = (userId: string) => {
    const employee = allUsers?.find(u => u.uid === userId);
    if(employee) {
        setSelectedEmployeeDetails(employee);
        setIsDetailDialogOpen(true);
    }
  };

  const displayedRecords = useMemo(() => {
    if (!allAttendanceRecords) return [];
    if (isManagerOrHr) {
      if (selectedEmployeeId === "all") {
        return allAttendanceRecords;
      }
      return allAttendanceRecords.filter(rec => rec.userId === selectedEmployeeId);
    }
    return allAttendanceRecords.filter(rec => rec.userId === currentUser?.uid);
  }, [allAttendanceRecords, isManagerOrHr, selectedEmployeeId, currentUser?.uid]);
  
  const pendingForDay = useMemo(() => {
    if (!date || !isManagerOrHr || !allAttendanceRecords) return [];
    return allAttendanceRecords.filter(r => isSameDay(new Date(r.date), date) && r.pendingStatus && !r.verified);
  }, [date, allAttendanceRecords, isManagerOrHr]);


  const DayContent = (props: DayContentProps) => {
    if (!displayedRecords) return <div className="relative flex justify-center items-center h-full w-full">{props.dayNumber}</div>;
    
    const recordsForDay = displayedRecords.filter(rec => isSameDay(new Date(rec.date), props.date));
    if (recordsForDay.length === 0) return <div className="relative flex justify-center items-center h-full w-full">{props.dayNumber}</div>;

    const uniqueRecords = recordsForDay.filter(rec => rec.status !== 'Unmarked' || rec.pendingStatus);

    return (
        <div className="relative flex justify-center items-center h-full w-full">
            {props.dayNumber}
            {uniqueRecords.length > 0 && (
                <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex space-x-1">
                    {uniqueRecords.slice(0, 3).map(rec => (
                    <div key={rec.id} className={cn("h-1.5 w-1.5 rounded-full", rec.verified ? statusStyles[rec.status as AttendanceStatus] : pendingStyles)} title={`${rec.userName}: ${rec.pendingStatus ? `Pending ${rec.pendingStatus}`: rec.status}`}></div>
                    ))}
                    {uniqueRecords.length > 3 && <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" title={`+${uniqueRecords.length - 3} more`}></div>}
                </div>
            )}
      </div>
    );
  };

  const selectedDayRecord = useMemo(() => {
    if (!date || !currentUser || !allAttendanceRecords) return null;
    return allAttendanceRecords.find(rec => isSameDay(new Date(rec.date), date) && rec.userId === currentUser.uid);
  }, [date, allAttendanceRecords, currentUser]);

  return (
    <>
      <PageHeader
        title="Attendance Calendar"
        description={isManagerOrHr ? "View and manage employee attendance." : "Mark your attendance and request leave."}
      />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
           <CardHeader>
            {isManagerOrHr && allUsers && (
              <div className="flex items-center justify-between mb-4">
                  <CardTitle className="font-headline">Team Calendar</CardTitle>
                  <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select Employee" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Employees</SelectItem>
                      {allUsers.filter(u => u.role === 'Senior Manager' || u.role === 'Management Admin').map(user => (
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
              classNames={{
                  day_content: 'relative flex items-center justify-center h-full w-full',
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
                                <button className="text-left hover:underline" onClick={() => handleViewEmployeeDetails(rec.userId)}>
                                    <p className="text-sm font-medium">{rec.userName}</p>
                                    <p className="text-xs text-muted-foreground">Wants to mark as <span className="font-semibold">{rec.pendingStatus}</span></p>
                                </button>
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
                    {date && displayedRecords && displayedRecords.filter(r => isSameDay(new Date(r.date), date) && r.verified).length > 0 ? (
                      displayedRecords.filter(r => isSameDay(new Date(r.date), date) && r.verified).map(rec => (
                        <div key={rec.id} className="flex items-center justify-between">
                            <button className="flex items-center gap-2 text-left hover:underline" onClick={() => handleViewEmployeeDetails(rec.userId)}>
                                <Avatar className="h-8 w-8"><AvatarFallback><User size={16} /></AvatarFallback></Avatar>
                                <span className="text-sm">{rec.userName}</span>
                            </button>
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

       <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
          </DialogHeader>
          {selectedEmployeeDetails && (
             <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-medium">{selectedEmployeeDetails.name}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">ID:</span>
                    <span className="font-mono text-xs">{selectedEmployeeDetails.uid}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Role:</span>
                    <span className="font-medium">{selectedEmployeeDetails.role}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Department:</span>
                    <span className="font-medium">{selectedEmployeeDetails.department}</span>
                </div>
             </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
