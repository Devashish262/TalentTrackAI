
"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { DataTable } from "./columns";
import { getColumns } from "./columns";
import { Loader2, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Candidate } from "@/lib/types";

function CandidateProfileDialog({
  candidate,
  isOpen,
  onOpenChange,
}: {
  candidate: (Candidate & { score: number }) | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  if (!candidate) return null;

  const status = candidate.status;
  const badgeVariant: "default" | "secondary" | "destructive" | "outline" =
    status === "Interviewing"
      ? "default"
      : status === "Pending"
      ? "secondary"
      : status === "Rejected"
      ? "destructive"
      : "outline";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{candidate.name}</DialogTitle>
          <DialogDescription>Candidate Profile</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Match Score</span>
            <span className="font-semibold">{candidate.score}%</span>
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


export function RecruitmentDataTable() {
  const [isRanking, setIsRanking] = React.useState(false);
  const [rankedResults, setRankedResults] = React.useState<(Candidate & { score: number; rank: number; })[]>([]);
  const [selectedCandidate, setSelectedCandidate] = React.useState<(Candidate & { score: number; }) | null>(null);
  const firestore = useFirestore();

  const candidatesRef = useMemoFirebase(() => firestore ? collection(firestore, 'candidates') : null, [firestore]);
  const { data: candidates, isLoading: isLoadingCandidates } = useCollection<Candidate>(candidatesRef);


  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!candidates) return;
    setIsRanking(true);
    // Simulate AI processing
    setTimeout(() => {
      const scoredCandidates = candidates.map(c => ({...c, score: Math.floor(Math.random() * 25) + 75 }));
      const sortedCandidates = scoredCandidates.sort((a, b) => b.score - a.score);
      const rankedCandidates = sortedCandidates.map((c, i) => ({ ...c, rank: i + 1 }));
      setRankedResults(rankedCandidates);
      setIsRanking(false);
    }, 2000);
  };
  
  const handleViewProfile = (candidate: Candidate & { score: number; rank: number; }) => {
    setSelectedCandidate(candidate);
  };

  const columns = getColumns(handleViewProfile);

  return (
    <>
    <CandidateProfileDialog 
        isOpen={!!selectedCandidate}
        onOpenChange={(isOpen) => !isOpen && setSelectedCandidate(null)}
        candidate={selectedCandidate}
    />
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">AI Resume Ranker</CardTitle>
            <CardDescription>
              Paste a job description and upload resumes to get started.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="job-description">Job Description</Label>
                <Textarea
                  id="job-description"
                  placeholder="e.g., Senior React Developer with 5 years of experience..."
                  rows={8}
                  required
                  defaultValue="Senior React Developer with 5+ years of experience in TypeScript, Next.js, and building scalable applications. Strong understanding of state management and testing."
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resumes">Resumes (PDF, DOCX)</Label>
                <Input id="resumes" type="file" multiple required />
                <p className="text-xs text-muted-foreground">
                  You can select multiple files. (This is a placeholder UI)
                </p>
              </div>
              <Button type="submit" className="w-full" disabled={isRanking}>
                {isRanking ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Ranking Candidates...
                  </>
                ) : (
                  "Rank Candidates"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="font-headline">Ranked Candidates</CardTitle>
            <CardDescription>
              Top candidates based on your job description.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isRanking || isLoadingCandidates ? (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                <p>{isRanking ? "Analyzing resumes..." : "Loading candidates..."}</p>
              </div>
            ) : rankedResults.length > 0 ? (
              <DataTable columns={columns} data={rankedResults} />
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground text-center">
                <p>Your ranked candidates will appear here after submission.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
    </>
  );
}
