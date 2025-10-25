"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { EmployeeDataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { type Employee } from "./columns";

export default function EmployeesPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([
    // This will be populated from data-table.tsx initially
  ]);
  const { toast } = useToast();

  const handleAddEmployee = (newEmployeeData: Omit<Employee, 'id' | 'avatar'>) => {
    const newEmployee: Employee = {
      id: `EMP-${String(employees.length + 1).padStart(3, '0')}`,
      avatar: `https://picsum.photos/seed/${Math.random()}/40/40`,
      ...newEmployeeData,
    };
    setEmployees(prev => [...prev, newEmployee]);
    toast({
      title: "Employee Added",
      description: `${newEmployee.name} has been added to the system.`,
    });
    setIsAddDialogOpen(false);
  };


  return (
    <>
      <PageHeader
        title="Employees"
        description="Manage employee profiles, roles, and information."
      >
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Employee
        </Button>
      </PageHeader>
      <EmployeeDataTable employees={employees} setEmployees={setEmployees} />
      
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Employee</DialogTitle>
            <DialogDescription>
              Enter the details for the new employee. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <form id="add-employee-form" onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const name = formData.get("name") as string;
              const title = formData.get("title") as string;
              const department = formData.get("department") as string;
              const email = formData.get("email") as string;
              if (name && title && department && email) {
                handleAddEmployee({ name, title, department, email });
              }
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name
                </Label>
                <Input id="name" name="name" placeholder="John Doe" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">
                  Title
                </Label>
                <Input id="title" name="title" placeholder="Software Engineer" className="col-span-3" required />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="department" className="text-right">
                  Department
                </Label>
                <Input id="department" name="department" placeholder="Engineering" className="col-span-3" required />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input id="email" name="email" type="email" placeholder="john.doe@example.com" className="col-span-3" required />
              </div>
            </div>
          </form>
          <DialogFooter>
            <Button type="submit" form="add-employee-form">Save Employee</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
