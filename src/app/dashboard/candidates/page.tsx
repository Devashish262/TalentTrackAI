
"use client";

import { useState, useMemo, useEffect } from "react";
import { type SortingState } from "@tanstack/react-table";
import { PageHeader } from "@/components/page-header";
import { DataTable, getColumns } from "./columns";
import { CandidatesSidebar } from "./sidebar";
import { Loader2, FileText } from "lucide-react";
import type { Candidate } from "@/lib/types";
import { mockCandidates } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export type CandidateStatus = "Application Received" | "Shortlisted" | "Interviewing" | "Offered" | "Rejected";

function CandidateProfileDialog({
  candidate,
  isOpen,
  onOpenChange,
}: {
  candidate: Candidate | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  if (!candidate) return null;

  const status = candidate.status;
   const statusVariants: Record<CandidateStatus, "default" | "secondary" | "destructive" | "outline"> = {
    "Application Received": "secondary",
    "Shortlisted": "default",
    "Interviewing": "default",
    "Offered": "default",
    "Rejected": "destructive"
};
  const badgeVariant = statusVariants[status];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{candidate.name}</DialogTitle>
          <DialogDescription>Candidate Profile</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Vacancy</span>
            <span className="font-semibold">{candidate.vacancy}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Experience</span>
            <span className="font-semibold">{candidate.experience} years</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Status</span>
            <Badge variant={badgeVariant} className="capitalize">{candidate.status}</Badge>
          </div>
           <div className="space-y-2">
            <h4 className="font-semibold">Resume</h4>
            <div className="p-4 bg-muted rounded-md flex items-center gap-3">
                <FileText className="h-6 w-6 text-muted-foreground"/>
                <p className="text-sm text-muted-foreground">resume_placeholder.pdf</p>
            </div>
           </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [statusFilter, setStatusFilter] = useState<CandidateStatus | "All">("All");
  const [vacancyFilter, setVacancyFilter] = useState<string>("All");
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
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

  const handleViewProfile = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
  }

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

  const columns = getColumns({ onUpdateStatus: handleUpdateStatus, onViewProfile: handleViewProfile });

  return (
    <>
    <CandidateProfileDialog 
        isOpen={!!selectedCandidate}
        onOpenChange={(isOpen) => !isOpen && setSelectedCandidate(null)}
        candidate={selectedCandidate}
    />
    <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
      <div className="hidden md:block">
        <CandidatesSidebar
          candidates={candidates}
          activeStatus={statusFilter}
          onStatusChange={setStatusFilter}
          activeVacancy={vacancyFilter}
          onVacancyChange={setVacancyChange}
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
            onViewProfile={handleViewProfile}
          />
        )}
      </div>
    </div>
    </>
  );
}
