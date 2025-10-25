"use client";

import { useEffect } from "react";
import { DataTable } from "./columns";
import { getColumns, type Employee } from "./columns";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const mockEmployees: Employee[] = [
  {
    id: "EMP-001",
    name: "Alice Johnson",
    title: "Senior Frontend Developer",
    department: "Engineering",
    email: "alice.j@example.com",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar-1')?.imageUrl || '',
  },
  {
    id: "EMP-002",
    name: "Bob Williams",
    title: "Product Manager",
    department: "Product",
    email: "bob.w@example.com",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar-2')?.imageUrl || '',
  },
  {
    id: "EMP-003",
    name: "Charlie Brown",
    title: "UI/UX Designer",
    department: "Design",
    email: "charlie.b@example.com",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar-3')?.imageUrl || '',
  },
  {
    id: "EMP-004",
    name: "Diana Miller",
    title: "Backend Developer",
    department: "Engineering",
    email: "diana.m@example.com",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar-4')?.imageUrl || '',
  },
  {
    id: "EMP-005",
    name: "Ethan Davis",
    title: "HR Manager",
    department: "Human Resources",
    email: "ethan.d@example.com",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar-5')?.imageUrl || '',
  },
    {
    id: "EMP-006",
    name: "Fiona Green",
    title: "Data Scientist",
    department: "Data",
    email: "fiona.g@example.com",
    avatar: PlaceHolderImages.find(p => p.id === 'avatar-6')?.imageUrl || '',
  },
];

interface EmployeeDataTableProps {
  employees: Employee[];
  setEmployees: (employees: Employee[] | ((prev: Employee[]) => Employee[])) => void;
}

export function EmployeeDataTable({ employees, setEmployees }: EmployeeDataTableProps) {
  
  useEffect(() => {
    // Load initial data on mount
    if (employees.length === 0) {
      setEmployees(mockEmployees);
    }
  }, []);

  const columns = getColumns(setEmployees as React.Dispatch<React.SetStateAction<Employee[]>>);

  return <DataTable columns={columns} data={employees} />;
}
