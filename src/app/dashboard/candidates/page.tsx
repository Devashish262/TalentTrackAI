
"use client";

import { useState, useMemo, useEffect } from "react";
import { type SortingState } from "@tanstack/react-table";
import { PageHeader } from "@/components/page-header";
import { DataTable, getColumns } from "./columns";
import { CandidatesSidebar } from "./sidebar";
import { Loader2, FileText } from "lucide-react";
import type { Candidate } from "@/lib/types";
import { mockCandidates, mockOpenPositions } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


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

function AddCandidateDialog({
  isOpen,
  onOpenChange,
  onAddCandidate,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddCandidate: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
    const vacancies = useMemo(() => mockOpenPositions.map(p => p.name), []);
    
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline">Add New Candidate</DialogTitle>
          <DialogDescription>
            Enter the details for the new candidate. This is a simulation and will not be persisted.
          </DialogDescription>
        </DialogHeader>
        <form id="add-candidate-form" onSubmit={onAddCandidate}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input id="name" name="name" placeholder="Jane Doe" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input id="email" name="email" type="email" placeholder="jane.d@example.com" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
               <Label htmlFor="vacancy" className="text-right">Vacancy</Label>
               <div className="col-span-3">
                <Select name="vacancy" required>
                    <SelectTrigger>
                        <SelectValue placeholder="Select a vacancy" />
                    </SelectTrigger>
                    <SelectContent>
                        {vacancies.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                </Select>
               </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="experience" className="text-right">Experience</Label>
              <Input id="experience" name="experience" type="number" placeholder="Years of experience" className="col-span-3" required />
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" form="add-candidate-form">Add Candidate</Button>
        </DialogFooter>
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
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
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

  const handleAddCandidate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const vacancy = formData.get("vacancy") as string;
    const experience = Number(formData.get("experience"));

    if (!name || !email || !vacancy || isNaN(experience)) {
        toast({ variant: "destructive", title: "Missing Fields", description: "Please fill out all fields correctly." });
        return;
    }

    const newCandidate: Candidate = {
        id: `CAND-${Date.now()}`,
        name,
        email,
        vacancy,
        experience,
        status: "Application Received",
        role: "Candidate",
        avatar: `https://picsum.photos/seed/${Math.random()}/40/40`,
    };

    setCandidates(prev => [newCandidate, ...prev]);
    toast({ title: "Candidate Added", description: `${name} has been added to the candidate pool.`});
    setIsAddDialogOpen(false);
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

  const columns = getColumns({ onUpdateStatus: handleUpdateStatus, onViewProfile: handleViewProfile });

  return (
    <>
    <CandidateProfileDialog 
        isOpen={!!selectedCandidate}
        onOpenChange={(isOpen) => !isOpen && setSelectedCandidate(null)}
        candidate={selectedCandidate}
    />
     <AddCandidateDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAddCandidate={handleAddCandidate}
    />
    <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
      <div className="hidden md:block">
        <CandidatesSidebar
          candidates={candidates}
          activeStatus={statusFilter}
          onStatusChange={setStatusFilter}
          activeVacancy={vacancyFilter}
          onVacancyChange={setVacancyFilter}
          onAddCandidateClick={() => setIsAddDialogOpen(true)}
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
