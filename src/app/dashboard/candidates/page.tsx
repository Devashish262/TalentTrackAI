
"use client";

import { useState, useMemo, useEffect } from "react";
import { type SortingState } from "@tanstack/react-table";
import { PageHeader } from "@/components/page-header";
import { DataTable, getColumns } from "./columns";
import { CandidatesSidebar } from "./sidebar";
import { Loader2 } from "lucide-react";
import type { Candidate } from "@/lib/types";
import { mockCandidates } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";

export type CandidateStatus = "Application Received" | "Shortlisted" | "Interviewing" | "Offered" | "Rejected";


export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [statusFilter, setStatusFilter] = useState<CandidateStatus | "All">("All");
  const [vacancyFilter, setVacancyFilter] = useState<string>("All");
  const { toast } = useToast();

  useEffect(() => {
    // Simulate fetching data
    setCandidates(mockCandidates);
    setIsLoading(false);
  }, []);

  const handleUpdateStatus = (candidateIds: string[], newStatus: CandidateStatus) => {
    setCandidates(prev => 
      prev.map(c => 
        candidateIds.includes(c.id) ? { ...c, status: newStatus } : c
      )
    );
    toast({
      title: "Candidates Updated",
      description: `The status of the selected candidates has been updated to "${newStatus}".`
    });
  };

  const filteredCandidates = useMemo(() => {
    let filtered = candidates;
    if (statusFilter !== "All") {
      filtered = filtered.filter(c => c.status === statusFilter);
    }
    if (vacancyFilter !== "All") {
        filtered = filtered.filter(c => c.vacancy === vacancyFilter);
    }
    return filtered;
  }, [candidates, statusFilter, vacancyFilter]);

  const columns = getColumns({ onUpdateStatus: handleUpdateStatus });

  return (
    <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
      <div className="hidden md:block">
        <CandidatesSidebar
          candidates={candidates}
          activeStatus={statusFilter}
          onStatusChange={setStatusFilter}
          activeVacancy={vacancyFilter}
          onVacancyChange={setVacancyFilter}
        />
      </div>
      <div className="space-y-6">
        <PageHeader
          title="Candidates"
          description="Manage all job applicants and track their progress."
        />
        
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <DataTable 
            columns={columns} 
            data={filteredCandidates} 
            sorting={sorting} 
            setSorting={setSorting} 
            onUpdateStatus={handleUpdateStatus}
          />
        )}
      </div>
    </div>
  );
}
