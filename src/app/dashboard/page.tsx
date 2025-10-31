
"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Briefcase, TrendingUp, Users, User, CheckCircle, Clock, CalendarOff, UserCheck, FileText, UserPlus, ShieldCheck } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "@/components/ui/badge";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { collection, query, where, Timestamp } from 'firebase/firestore';
import type { Candidate, Employee, AttendanceRecord, OpenPosition } from "@/lib/types";
import { isSameDay, startOfToday } from "date-fns";
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const chartData = [
  { month: "January", sentiment: 85 },
  { month: "February", sentiment: 88 },
  { month: "March", sentiment: 82 },
  { month: "April", sentiment: 90 },
  { month: "May", sentiment: 92 },
  { month: "June", sentiment: 89 },
];

const chartConfig = {
  sentiment: {
    label: "Sentiment Score",
    color: "hsl(var(--primary))",
  },
};

const ManagerAdminDashboard = () => {
    const firestore = useFirestore();

    const usersCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
    const { data: employees } = useCollection<Employee>(usersCollectionRef);

    const attendanceCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'attendance') : null, [firestore]);
    const { data: attendanceRecords } = useCollection<AttendanceRecord>(attendanceCollectionRef);
    
    const pendingApprovals = useMemo(() => {
        if (!attendanceRecords) return 0;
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
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Employee Sentiment Analysis</CardTitle>
            <CardDescription>
              Monthly sentiment scores based on anonymous feedback.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <RechartsBarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis
                    domain={[50, 100]}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                 />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="sentiment" fill="var(--color-sentiment)" radius={4} />
              </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </>
    )
};

const HRDashboard = () => {
    const firestore = useFirestore();
    const today = startOfToday();

    const candidatesCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'candidates') : null, [firestore]);
    const { data: candidates } = useCollection<Candidate>(candidatesCollectionRef);

    const openPositionsCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'open_positions') : null, [firestore]);
    const { data: openPositions } = useCollection<OpenPosition>(openPositionsCollectionRef);

    const attendanceCollectionRef = useMemoFirebase(() => firestore ? collection(firestore, 'attendance') : null, [firestore]);
    const { data: attendanceRecords } = useCollection<AttendanceRecord>(attendanceCollectionRef);
    
    const activeCandidates = useMemo(() => candidates?.filter(c => c.status !== 'Rejected') || [], [candidates]);
    
    const employeesPresent = useMemo(() => {
        if (!attendanceRecords) return [];
        return attendanceRecords.filter(r => r.verified && isSameDay(new Date(r.date), today) && r.status === 'Present')
    }, [attendanceRecords, today]);

    const employeesOnLeave = useMemo(() => {
        if (!attendanceRecords) return [];
        return attendanceRecords.filter(r => r.verified && isSameDay(new Date(r.date), today) && r.status === 'Leave')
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
        <Card className="hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => handleCardClick("Active Candidates", activeCandidates.map(c => ({ id: c.id, name: c.name, detail: c.role })))}>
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
      <div className="grid gap-4 lg:grid-cols-1">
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
                        <span className="font-medium">{item.name}</span>
                        <span className="text-xs text-muted-foreground ml-2">ID: {item.id}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{item.detail}</span>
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
    const firestore = useFirestore();
    const { user: authUser } = useUser();

    const userDocRef = useMemoFirebase(() => (firestore && authUser) ? doc(firestore, 'users', authUser.uid) : null, [firestore, authUser]);
    const { data: employee } = useDoc<Employee>(userDocRef);

    const employeeAvatar = PlaceHolderImages.find(p => p.id === 'avatar-4');

    return (
    <div className="grid gap-6">
        <Card className="flex items-center p-6 gap-6">
            <Avatar className="h-20 w-20 border-2 border-primary">
                {employeeAvatar && <AvatarImage src={employeeAvatar.imageUrl} alt={employee?.name || ""} data-ai-hint={employeeAvatar.imageHint} />}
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
    </div>
    )
};


export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const userDocRef = useMemoFirebase(() => (firestore && user) ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: currentUserData, isLoading: isRoleLoading } = useDoc<Employee>(userDocRef);
  
  const role = currentUserData?.role;

  if (isUserLoading || isRoleLoading) {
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
        // Render employee dashboard or a generic one if role is not defined
        return <EmployeeDashboard />;
    }
  }

  const getDescriptionByRole = () => {
     switch(role) {
      case 'Management Admin':
      case 'Senior Manager':
        return "Welcome back! Here's a summary of your organization.";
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
