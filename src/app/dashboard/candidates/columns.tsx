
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
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useReactTable, getCoreRowModel, flexRender, getSortedRowModel, type SortingState, getPaginationRowModel, getFilteredRowModel } from "@tanstack/react-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { Candidate } from "@/lib/types";
import type { CandidateStatus } from "./page";

const statusVariants: Record<CandidateStatus, "default" | "secondary" | "destructive" | "outline"> = {
    "Application Received": "secondary",
    "Shortlisted": "default",
    "Interviewing": "default",
    "Offered": "default",
    "Rejected": "destructive"
};


const ActionsCell = ({ row, onUpdateStatus, onViewProfile }: { row: any; onUpdateStatus: (ids: string[], status: CandidateStatus) => void; onViewProfile: (candidate: Candidate) => void; }) => {
  const candidate = row.original as Candidate;

  const handleStatusChange = (newStatus: CandidateStatus) => {
    onUpdateStatus([candidate.id], newStatus);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onViewProfile(candidate)}>View Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
            <DropdownMenuSubTrigger>Change Status</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => handleStatusChange("Shortlisted")}>Shortlisted</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("Interviewing")}>Interviewing</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("Offered")}>Offered</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleStatusChange("Rejected")}>Rejected</DropdownMenuItem>
            </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};


export const getColumns = ({ onUpdateStatus, onViewProfile }: { onUpdateStatus: (ids: string[], status: CandidateStatus) => void; onViewProfile: (candidate: Candidate) => void; }): ColumnDef<Candidate>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Candidate
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const candidate = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={candidate.avatar} alt={candidate.name} />
            <AvatarFallback>{candidate.name?.charAt(0).toUpperCase() || <User />}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{candidate.name}</div>
            <div className="text-xs text-muted-foreground">{candidate.email}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "vacancy",
    header: "Vacancy",
  },
  {
    accessorKey: "experience",
    header: "Experience",
    cell: ({ row }) => `${row.original.experience} years`,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
        const status = row.original.status;
        return <Badge variant={statusVariants[status]}>{status}</Badge>
    }
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
        const { onUpdateStatus, onViewProfile } = (table.options.meta as any);
        return <ActionsCell row={row} onUpdateStatus={onUpdateStatus} onViewProfile={onViewProfile} />;
    },
  },
];

interface DataTableProps {
  columns: ColumnDef<Candidate>[];
  data: Candidate[];
  sorting: SortingState;
  setSorting: React.Dispatch<React.SetStateAction<SortingState>>;
  onUpdateStatus: (ids: string[], status: CandidateStatus) => void;
  onViewProfile: (candidate: Candidate) => void;
}

export function DataTable({
  columns,
  data,
  sorting,
  setSorting,
  onUpdateStatus,
  onViewProfile,
}: DataTableProps) {
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    getPaginationRowModel: getPaginationRowModel(),
    state: {
      sorting,
      rowSelection,
    },
    meta: {
        onUpdateStatus,
        onViewProfile
    }
  });

  const handleBulkStatusChange = (status: CandidateStatus) => {
    const selectedIds = table.getFilteredSelectedRowModel().rows.map(row => row.original.id);
    if(selectedIds.length > 0) {
        onUpdateStatus(selectedIds, status);
        table.toggleAllPageRowsSelected(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-0">
        <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold">All Candidates</h3>
            {table.getFilteredSelectedRowModel().rows.length > 0 && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                            Update Status ({table.getFilteredSelectedRowModel().rows.length}) <ArrowUpDown className="ml-2 h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleBulkStatusChange("Shortlisted")}>Shortlisted</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleBulkStatusChange("Interviewing")}>Interviewing</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleBulkStatusChange("Offered")}>Offered</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => handleBulkStatusChange("Rejected")}>Rejected</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </div>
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
                    No candidates found for the selected filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end space-x-2 p-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
