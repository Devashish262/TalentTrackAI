"use client";

import { useState } from "react";
import { type ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal, ArrowUpDown, User } from "lucide-react";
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
import { useReactTable, getCoreRowModel, flexRender } from "@tanstack/react-table";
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";

export type Employee = {
  uid: string;
  name?: string; // name is optional in UserProfile
  email: string;
  role: string;
  title?: string;
  department?: string;
  avatar?: string;
};

const EmployeeActions = ({ employee, setEmployees }: { employee: Employee, setEmployees: React.Dispatch<React.SetStateAction<Employee[]>> }) => {
  const { toast } = useToast();
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);

  const handleDeactivate = () => {
    let originalEmployees: Employee[] = [];
    
    // Temporarily remove the employee and show a toast with an undo action
    setEmployees(prev => {
      originalEmployees = prev;
      return prev.filter(e => e.uid !== employee.uid)
    });

    toast({
      title: "Employee Deactivated",
      description: `${employee.name || employee.email} has been deactivated.`,
      action: (
        <ToastAction altText="Undo" onClick={() => {
          setEmployees(originalEmployees)
        }}>
          Undo
        </ToastAction>
      ),
    });
  };
  
  const handleSaveChanges = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    const formData = new FormData(event.currentTarget);
    const updatedData = {
      name: formData.get("name") as string,
      title: formData.get("title") as string,
      department: formData.get("department") as string,
      email: formData.get("email") as string,
    };

    setEmployees(prev => prev.map(e => e.uid === employee.uid ? { ...e, ...updatedData } : e));
    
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
                  This will deactivate {employee.name}'s account. This action cannot be easily undone from the UI.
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
    </>
  );
};


export const getColumns = (setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>): ColumnDef<Employee>[] => [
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
          <EmployeeActions employee={row.original} setEmployees={setEmployees} />
        </div>
      );
    },
  },
];

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
}

export function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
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
