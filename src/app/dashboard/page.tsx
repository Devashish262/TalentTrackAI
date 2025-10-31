
"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Briefcase, Users, User, CheckCircle, Clock, CalendarOff, UserCheck, FileText, UserPlus, ShieldCheck, Loader2, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";
import type { Candidate, Employee, AttendanceRecord, OpenPosition } from "@/lib/types";
import { mockEmployees, mockInitialAttendance, mockCandidates, mockOpenPositions, mockUsers } from "@/lib/mock-data";
import { isSameDay, startOfToday } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SentimentAnalysisCard } from "./sentiment-analysis-card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";


const ManagerAdminDashboard = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

    useEffect(() => {
        setEmployees(mockEmployees);
        setAttendanceRecords(mockInitialAttendance);
    }, []);
    
    const pendingApprovals = useMemo(() => {
        return attendanceRecords.filter(a => !!a.pendingStatus).length;
    }, [attendanceRecords]);
    
    return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Employees
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              -1 since last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Onboarding
            </CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+2</div>
            <p className="text-xs text-muted-foreground">
              New employees this month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{pendingApprovals}</div>
            <p className="text-xs text-muted-foreground">
              Leave requests to review
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Compliance
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.8%</div>
            <p className="text-xs text-muted-foreground">
              Policy acknowledgement
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-1">
        <SentimentAnalysisCard />
      </div>
    </>
    )
};

const HRDashboard = () => {
    const today = startOfToday();

    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [openPositions, setOpenPositions] = useState<OpenPosition[]>([]);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);

    useEffect(() => {
        setCandidates(mockCandidates);
        setOpenPositions(mockOpenPositions);
        setAttendanceRecords(mockInitialAttendance);
    }, []);

    const activeCandidates = useMemo(() => candidates.filter(c => c.status !== 'Rejected') || [], [candidates]);
    
    const employeesPresent = useMemo(() => {
        return attendanceRecords.filter(r => r.verified && isSameDay(r.date, today) && r.status === 'Present')
    }, [attendanceRecords, today]);

    const employeesOnLeave = useMemo(() => {
        return attendanceRecords.filter(r => r.verified && isSameDay(r.date, today) && r.status === 'Leave')
    }, [attendanceRecords, today]);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [dialogTitle, setDialogTitle] = useState("");
    const [dialogData, setDialogData] = useState<{ id: string; name: string | undefined, detail: string }[]>([]);

    const handleCardClick = (title: string, data: { id: string, name: string | undefined, detail: string }[]) => {
      setDialogTitle(title);
      setDialogData(data);
      setIsDialogOpen(true);
    };

    return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => handleCardClick("Open Positions", (openPositions || []).map(p => ({ id: p.id, name: p.name, detail: p.department }))) }>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
              Open Positions
              </CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
              <div className="text-2xl font-bold">{openPositions?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
              +2 since last month
              </p>
          </CardContent>
        </Card>
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => handleCardClick("Active Candidates", activeCandidates.map(c => ({ id: c.id, name: c.name, detail: c.role }))) }>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
              Active Candidates
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
              <div className="text-2xl font-bold">+{activeCandidates.length}</div>
              <p className="text-xs text-muted-foreground">
              +18% from last month
              </p>
          </CardContent>
        </Card>
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => handleCardClick("Employees Present Today", employeesPresent.map(e => ({ id: e.userId, name: e.userName, detail: 'Employee' })))}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Employees Present</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
              <div className="text-2xl font-bold">{employeesPresent.length}</div>
              <p className="text-xs text-muted-foreground">
              As of today
              </p>
          </CardContent>
        </Card>
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => handleCardClick("Employees on Leave Today", employeesOnLeave.map(e => ({ id: e.userId, name: e.userName, detail: 'Employee' })))}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
              Employees on Leave
              </CardTitle>
              <CalendarOff className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
              <div className="text-2xl font-bold">{employeesOnLeave.length}</div>
              <p className="text-xs text-muted-foreground">
              Approved for today
              </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Recent Activity</CardTitle>
                <CardDescription>An overview of recent recruitment events.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <div className="bg-green-100 dark:bg-green-900 p-2 rounded-full">
                            <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            <span className="font-semibold text-foreground">Alice Johnson</span> applied for the <span className="font-semibold text-foreground">Senior React Developer</span> position.
                        </p>
                        <Badge variant="outline">2 hours ago</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                         <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-full">
                            <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Interview scheduled with <span className="font-semibold text-foreground">Bob Williams</span> for tomorrow.
                        </p>
                        <Badge variant="outline">1 day ago</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-green-100 dark:bg-green-900 p-2 rounded-full">
                            <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            <span className="font-semibold text-foreground">Charlie Brown</span> applied for the <span className="font-semibold text-foreground">UX Designer</span> position.
                        </p>
                         <Badge variant="outline">3 days ago</Badge>
                    </div>
                </div>
            </CardContent>
        </Card>
        <SentimentAnalysisCard />
      </div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 max-h-80 overflow-y-auto">
            {dialogData.length > 0 ? (
              <ul className="space-y-3">
                {dialogData.map((item) => (
                  <li key={item.id} className="flex items-center justify-between p-2 bg-muted rounded-md">
                    <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">ID: {item.id} | Role: {item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-center">No data to display for this category.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
    )
};


const EmployeeDashboard = () => {
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [feedback, setFeedback] = useState("");
    const { toast } = useToast();

    useEffect(() => {
        const userStr = sessionStorage.getItem('mockUser');
        if (userStr) {
            const user: Employee = JSON.parse(userStr);
            const fullUser = mockUsers.find(u => u.uid === user.uid);
            setEmployee(fullUser || null);
        }
    }, []);

    const handleFeedbackSubmit = () => {
        if (!feedback.trim()) {
            toast({
                variant: 'destructive',
                title: 'Feedback cannot be empty',
                description: 'Please write something before submitting.',
            });
            return;
        }
        // In a real app, this would send to a database.
        // Here, we just simulate the anonymous submission.
        console.log("Anonymous feedback submitted:", feedback);
        setFeedback("");
        toast({
            title: 'Feedback Submitted',
            description: 'Thank you! Your anonymous feedback has been received.',
        });
    };

    const employeeAvatar = useMemo(() => {
        return PlaceHolderImages.find(p => p.id === `avatar-${employee?.uid}`);
    }, [employee]);

    return (
    <div className="grid gap-6">
        <Card className="flex items-center p-6 gap-6">
            <Avatar className="h-20 w-20 border-2 border-primary">
                {employee?.avatar && <AvatarImage src={employee.avatar} alt={employee.name || ""} />}
                <AvatarFallback className="text-2xl"><User /></AvatarFallback>
            </Avatar>
            <div>
                <h2 className="text-2xl font-bold text-foreground">Welcome back, {employee?.name || 'Employee'}!</h2>
                <p className="text-muted-foreground">{employee?.title} &middot; {employee?.department}</p>
            </div>
        </Card>
        <div className="grid gap-4 md:grid-cols-2">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-lg">My Attendance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Last 5 Days</span>
                        <div className="flex items-center gap-1">
                            <CheckCircle className="text-green-500"/>
                            <CheckCircle className="text-green-500"/>
                            <CheckCircle className="text-green-500"/>
                            <Clock className="text-yellow-500"/>
                            <CheckCircle className="text-green-500"/>
                        </div>
                    </div>
                     <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Leave Balance</span>
                        <span className="font-bold">12 days</span>
                    </div>
                </CardContent>
            </Card>
            <Card>
                 <CardHeader>
                    <CardTitle className="font-headline text-lg">My Tasks</CardTitle>
                </CardHeader>
                 <CardContent className="space-y-2">
                   <p className="text-sm text-muted-foreground">No pending tasks.</p>
                </CardContent>
            </Card>
        </div>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2">
                    <MessageSquare />
                    Submit Anonymous Feedback
                </CardTitle>
                <CardDescription>
                    Share your thoughts, suggestions, or concerns with HR. Your submission is completely anonymous.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="feedback-textarea">Your Feedback</Label>
                    <Textarea
                        id="feedback-textarea"
                        placeholder="What's on your mind? (e.g., thoughts on workload, company culture, or suggestions for improvement)"
                        rows={5}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                    />
                </div>
                <Button onClick={handleFeedbackSubmit}>Submit Anonymously</Button>
            </CardContent>
        </Card>
    </div>
    )
};


export default function DashboardPage() {
  const [role, setRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const user = sessionStorage.getItem('mockUser');
    if (user) {
        setRole(JSON.parse(user).role);
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }

  const renderDashboardByRole = () => {
    switch(role) {
      case 'Management Admin':
      case 'Senior Manager':
        return <ManagerAdminDashboard />;
      case 'HR Recruiter':
        return <HRDashboard />;
      case 'Employee':
        return <EmployeeDashboard />;
      default:
        return <EmployeeDashboard />;
    }
  }

  const getDescriptionByRole = () => {
     switch(role) {
      case 'Management Admin':
        return "Welcome back! Here's a summary of your organization.";
      case 'Senior Manager':
        return "Welcome back! Here's a summary of your team and organization.";
      case 'HR Recruiter':
        return "Welcome back! Here's a summary of your recruitment and workforce activity.";
      case 'Employee':
      default:
        return "Your personal dashboard.";
    }
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={getDescriptionByRole()}
      />
      {renderDashboardByRole()}
    </>
  );
}

    