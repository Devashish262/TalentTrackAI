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
import { columns, type Candidate } from "./columns";
import { Loader2 } from "lucide-react";

const mockCandidates: Candidate[] = [
  {
    id: "CAND-001",
    rank: 1,
    name: "Alice Johnson",
    score: 95,
    status: "Interviewing",
  },
  {
    id: "CAND-002",
    rank: 2,
    name: "Bob Williams",
    score: 92,
    status: "Pending",
  },
  {
    id: "CAND-003",
    rank: 3,
    name: "Charlie Brown",
    score: 88,
    status: "Pending",
  },
  {
    id: "CAND-004",
    rank: 4,
    name: "Diana Miller",
    score: 85,
    status: "Rejected",
  },
  {
    id: "CAND-005",
    rank: 5,
    name: "Ethan Davis",
    score: 81,
    status: "Pending",
  },
];

export function RecruitmentDataTable() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [results, setResults] = React.useState<Candidate[]>([]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    // Simulate AI processing
    setTimeout(() => {
      setResults(mockCandidates);
      setIsLoading(false);
    }, 2000);
  };

  return (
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
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resumes">Resumes (PDF, DOCX)</Label>
                <Input id="resumes" type="file" multiple required />
                <p className="text-xs text-muted-foreground">
                  You can select multiple files.
                </p>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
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
            {isLoading && results.length === 0 ? (
              <div className="flex items-center justify-center h-64 text-muted-foreground">
                <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                <p>Analyzing resumes...</p>
              </div>
            ) : results.length > 0 ? (
              <DataTable columns={columns} data={results} />
            ) : (
              <div className="flex items-center justify-center h-64 text-muted-foreground text-center">
                <p>Your ranked candidates will appear here after submission.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
