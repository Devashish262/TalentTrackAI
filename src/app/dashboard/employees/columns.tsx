
"use client";

import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown, User, Bot, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useReactTable, getCoreRowModel, flexRender, getSortedRowModel, type SortingState } from "@tanstack/react-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import { useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { doc, collection } from 'firebase/firestore';
import { generateAIPerformanceEvaluation, type AIPerformanceEvaluation } from "@/ai/flows/ai-performance-analyst";
import type { Employee, PerformanceRecord } from "@/lib/types";

const AIEvaluationDialog = ({ employee, isOpen, onOpenChange }: { employee: Employee, isOpen: boolean, onOpenChange: (open: boolean) => void }) => {
    const firestore = useFirestore();
    const performanceRecordRef = useMemoFirebase(() => {
        if (!firestore || !employee.uid) return null;
        return doc(firestore, 'performance', employee.uid);
    }, [firestore, employee.uid]);

    const { data: performanceRecord, isLoading: isLoadingRecord } = useDoc<PerformanceRecord>(performanceRecordRef);

    const [aiEvaluation, setAIEvaluation] = useState<AIPerformanceEvaluation | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const { toast } = useToast();

    const handleGenerateEvaluation = async () => {
        if (!performanceRecord || !employee.name) return;

        setIsGenerating(true);
        setAIEvaluation(null);
        try {
            const result = await generateAIPerformanceEvaluation({
                employeeName: employee.name,
                employeeRole: employee.role,
                taskCompletionRate: performanceRecord.taskCompletionRate,
                feedbackScore: performanceRecord.feedbackScore,
                deadlinesMissed: performanceRecord.deadlinesMissed,
                attendanceRate: performanceRecord.attendanceRate,
                managerNotes: performanceRecord.managerNotes,
                projectOutcomes: performanceRecord.projectOutcomes,
            });
            setAIEvaluation(result);
        } catch (error) {
            console.error("Error generating AI evaluation:", error);
            toast({
                variant: "destructive",
                title: "AI Evaluation Failed",
                description: "Could not generate the performance evaluation. Please try again later.",
            });
        } finally {
            setIsGenerating(false);
        }
    };
    
    // Reset state when dialog is closed
    const handleOpenChange = (open: boolean) => {
        if(!open) {
            setAIEvaluation(null);
            setIsGenerating(false);
        }
        onOpenChange(open);
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>AI Performance Evaluation for {employee.name}</DialogTitle>
                    <DialogDescription>
                        Review performance data and generate an AI-powered evaluation report.
                    </DialogDescription>
                </DialogHeader>
                {isLoadingRecord ? (
                    <div className="flex items-center justify-center h-48"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
                ) : !performanceRecord ? (
                    <div className="py-8 text-center text-muted-foreground">No performance data found for this employee.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                        {/* Left side: Performance Data */}
                        <div className="space-y-4">
                            <h4 className="font-semibold text-lg">Performance Data</h4>
                            <div className="text-sm space-y-2">
                                <div className="flex justify-between"><span className="text-muted-foreground">Task Completion:</span><span className="font-bold">{performanceRecord.taskCompletionRate}%</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Feedback Score:</span><span className="font-bold">{performanceRecord.feedbackScore}/5</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Deadlines Missed:</span><span className="font-bold">{performanceRecord.deadlinesMissed}</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Attendance Rate:</span><span className="font-bold">{performanceRecord.attendanceRate}%</span></div>
                            </div>
                            <div>
                                <h5 className="font-semibold">Manager Notes</h5>
                                <p className="text-sm text-muted-foreground mt-1">{performanceRecord.managerNotes}</p>
                            </div>
                             <div>
                                <h5 className="font-semibold">Project Outcomes</h5>
                                <p className="text-sm text-muted-foreground mt-1">{performanceRecord.projectOutcomes}</p>
                            </div>
                        </div>

                        {/* Right side: AI Evaluation */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h4 className="font-semibold text-lg">AI-Generated Report</h4>
                                <Button size="sm" onClick={handleGenerateEvaluation} disabled={isGenerating}>
                                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                                    Generate
                                </Button>
                            </div>

                            {isGenerating && (
                                <div className="flex items-center justify-center h-48 bg-muted rounded-md">
                                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                </div>
                            )}

                            {aiEvaluation && (
                                <div className="space-y-4 text-sm prose prose-sm max-w-none">
                                    <div>
                                        <h5 className="font-semibold">Performance Summary</h5>
                                        <p className="text-muted-foreground">{aiEvaluation.summary}</p>
                                    </div>
                                    <div>
                                        <h5 className="font-semibold">Key Strengths</h5>
                                        <ul className="list-disc pl-5 text-muted-foreground">
                                            {aiEvaluation.strengths.map(s => <li key={s}>{s}</li>)}
                                        </ul>
                                    </div>
                                    <div>
                                        <h5 className="font-semibold">Areas for Improvement</h5>
                                         <ul className="list-disc pl-5 text-muted-foreground">
                                            {aiEvaluation.improvements.map(i => <li key={i}>{i}</li>)}
                                        </ul>
                                    </div>
                                    <div>
                                        <h5 className="font-semibold">Training Recommendations</h5>
                                         <ul className="list-disc pl-5 text-muted-foreground">
                                            {aiEvaluation.recommendations.map(r => <li key={r}>{r}</li>)}
                                        </ul>
                                    </div>
                                    <div className="flex justify-between items-center border-t pt-4">
                                        <h5 className="font-semibold">Overall Rating</h5>
                                        <span className="font-bold text-lg">{aiEvaluation.rating} / 5</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

const EmployeeActions = ({ employee }: { employee: Employee }) => {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isEvaluationDialogOpen, setIsEvaluationDialogOpen] = useState(false);

  const handleDeactivate = () => {
    if (!firestore) return;
    const docRef = doc(firestore, 'users', employee.uid);
    deleteDocumentNonBlocking(docRef);

    toast({
      title: "Employee Deactivated",
      description: `${employee.name || employee.email} has been deactivated.`,
    });
  };
  
  const handleSaveChanges = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore) return;
    
    const formData = new FormData(event.currentTarget);
    const updatedData = {
      name: formData.get("name") as string,
      title: formData.get("title") as string,
      department: formData.get("department") as string,
      email: formData.get("email") as string,
    };
    
    const docRef = doc(firestore, 'users', employee.uid);
    updateDocumentNonBlocking(docRef, updatedData);
    
    toast({
      title: "Changes Saved",
      description: `The profile for ${updatedData.name} has been updated.`,
    });
    setIsEditDialogOpen(false);
  };
  
  const handleScheduleMeeting = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const inviteEmail = formData.get("invite-email") as string;
      
      // In a real app, this would integrate with a calendar API
      toast({
          title: "Meeting Scheduled (Simulated)",
          description: `A meeting invite has been sent to ${inviteEmail}.`
      });
      setIsScheduleDialogOpen(false);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onSelect={() => setIsEditDialogOpen(true)}>
            Edit Profile
          </DropdownMenuItem>
           <DropdownMenuItem onSelect={() => setIsEvaluationDialogOpen(true)}>
            Generate AI Evaluation
          </DropdownMenuItem>
           <DropdownMenuItem onSelect={() => setIsScheduleDialogOpen(true)}>
            Schedule Meeting
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem
                onSelect={(e) => e.preventDefault()}
                className="text-destructive focus:text-destructive"
              >
                Deactivate
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will deactivate {employee.name}'s account.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeactivate} variant="destructive">
                  Deactivate
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Make changes to {employee.name}'s profile here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <form id={`edit-form-${employee.uid}`} onSubmit={handleSaveChanges}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input id="name" name="name" defaultValue={employee.name} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input id="title" name="title" defaultValue={employee.title} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="department" className="text-right">
                  Department
                </Label>
                <Input id="department" name="department" defaultValue={employee.department} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input id="email" name="email" type="email" defaultValue={employee.email} className="col-span-3" />
              </div>
            </div>
          </form>
          <DialogFooter>
            <Button type="submit" form={`edit-form-${employee.uid}`}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
       <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Schedule Meeting</DialogTitle>
            <DialogDescription>
              Send a meeting invitation to {employee.name}.
            </DialogDescription>
          </DialogHeader>
            <form id={`schedule-meeting-form-${employee.uid}`} onSubmit={handleScheduleMeeting}>
                <div className="grid gap-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="invite-email">Recipient Email</Label>
                    <Input id="invite-email" name="invite-email" type="email" defaultValue={employee.email} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="meeting-title">Meeting Title</Label>
                    <Input id="meeting-title" name="meeting-title" defaultValue={`Sync-up with ${employee.name}`} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="meeting-time">Proposed Time</Label>
                    <Input id="meeting-time" name="meeting-time" type="datetime-local" required />
                </div>
                </div>
            </form>
          <DialogFooter>
            <Button onClick={() => setIsScheduleDialogOpen(false)} variant="outline">Cancel</Button>
            <Button type="submit" form={`schedule-meeting-form-${employee.uid}`}>Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <AIEvaluationDialog 
        employee={employee}
        isOpen={isEvaluationDialogOpen}
        onOpenChange={setIsEvaluationDialogOpen}
      />
    </>
  );
};


export const getColumns = (): ColumnDef<Employee>[] => [
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const employee = row.original;
      const name = employee.name || employee.email;
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={employee.avatar} alt={name} />
            <AvatarFallback>{name?.charAt(0).toUpperCase() || <User />}</AvatarFallback>
          </Avatar>
          <span className="font-medium">{name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "title",
    header: "Title",
     cell: ({ row }) => row.original.title || "N/A",
  },
  {
    accessorKey: "department",
    header: "Department",
    cell: ({ row }) => row.original.department || "N/A",
  },
  {
    accessorKey: "role",
    header: "Role",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      return (
        <div className="text-right">
          <EmployeeActions employee={row.original} />
        </div>
      );
    },
  },
];

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  sorting,
  setSorting,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  });

  return (
    <Card>
      <CardContent className="p-0">
        <div className="rounded-md">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No employees found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
