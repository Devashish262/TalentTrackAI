
"use client";

import { useState } from "react";
import { type SortingState } from "@tanstack/react-table";
import { PageHeader } from "@/components/page-header";
import { DataTable, getColumns } from "./columns";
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
import { Loader2 } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Employee } from "@/lib/types";


export default function EmployeesPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const usersCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);

  const { data: employees, isLoading } = useCollection<Employee>(usersCollectionRef);

  const handleAddEmployee = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firestore) return;

    const formData = new FormData(event.currentTarget);
    const name = formData.get("name") as string;
    const title = formData.get("title") as string;
    const department = formData.get("department") as string;
    const email = formData.get("email") as string;
    const role = formData.get("role") as string;
    
    if (!name || !title || !department || !email || !role) {
      toast({
        variant: "destructive",
        title: "Missing Fields",
        description: "Please fill out all fields.",
      });
      return;
    }

    const newEmployee: Omit<Employee, 'uid'> = {
      name,
      title,
      department,
      email,
      role,
      avatar: `https://picsum.photos/seed/${Math.random()}/40/40`,
    };

    // In a real app, you'd create the user in Firebase Auth first, get the UID, then create the doc.
    // For this prototype, we're skipping the auth creation part.
    const usersCollection = collection(firestore, 'users');
    addDocumentNonBlocking(usersCollection, newEmployee);
    
    toast({
      title: "Employee Added",
      description: `${newEmployee.name} has been added to the list.`,
    });
    setIsAddDialogOpen(false);
  };

  const columns = getColumns();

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
      
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      ) : (
        <DataTable columns={columns} data={employees || []} sorting={sorting} setSorting={setSorting} />
      )}
      
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Employee</DialogTitle>
            <DialogDescription>
              Enter the details for the new employee. This will create a new record in Firestore.
            </DialogDescription>
          </DialogHeader>
          <form id="add-employee-form" onSubmit={handleAddEmployee}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Name</Label>
                <Input id="name" name="name" placeholder="John Doe" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">Email</Label>
                <Input id="email" name="email" type="email" placeholder="john.doe@example.com" className="col-span-3" required />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="title" className="text-right">Title</Label>
                <Input id="title" name="title" placeholder="Software Engineer" className="col-span-3" required />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="department" className="text-right">Department</Label>
                <Input id="department" name="department" placeholder="Engineering" className="col-span-3" required />
              </div>
               <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">Role</Label>
                 <Input id="role" name="role" placeholder="Employee" className="col-span-3" required />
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
