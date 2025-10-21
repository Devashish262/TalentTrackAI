import { PageHeader } from "@/components/page-header";
import { EmployeeDataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export default function EmployeesPage() {
  return (
    <>
      <PageHeader
        title="Employees"
        description="Manage employee profiles, roles, and information."
      >
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Employee
        </Button>
      </PageHeader>
      <EmployeeDataTable />
    </>
  );
}
