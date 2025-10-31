
"use client";

import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Users, Eye } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Candidate } from '@/lib/types';
import type { CandidateStatus } from './page';
import { mockOpenPositions } from '@/lib/mock-data';

interface CandidatesSidebarProps {
  candidates: Candidate[];
  activeStatus: CandidateStatus | "All";
  onStatusChange: (status: CandidateStatus | "All") => void;
  activeVacancy: string;
  onVacancyChange: (vacancy: string) => void;
  onAddCandidateClick: () => void;
}

const statusFilters: (CandidateStatus | "All")[] = ["All", "Application Received", "Shortlisted", "Rejected"];

export function CandidatesSidebar({ candidates, activeStatus, onStatusChange, activeVacancy, onVacancyChange, onAddCandidateClick }: CandidatesSidebarProps) {

  const statusCounts = useMemo(() => {
    return statusFilters.reduce((acc, status) => {
        if (status === "All") {
            acc[status] = candidates.length;
        } else {
            acc[status] = candidates.filter(c => c.status === status).length;
        }
        return acc;
    }, {} as Record<CandidateStatus | "All", number>);
  }, [candidates]);
  
  const vacancies = useMemo(() => {
    return mockOpenPositions.map(p => p.name);
  }, []);

  return (
    <div className="space-y-4">
      <div className='flex items-center gap-3 mb-6'>
        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 text-primary rounded-lg">
            <Users className="w-5 h-5" />
        </div>
        <h2 className="text-xl font-bold font-headline">Candidates</h2>
      </div>

      <Button onClick={onAddCandidateClick} size="lg" className="w-full bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-700 text-white dark:text-white">
        <Plus className="mr-2 h-5 w-5" /> Add Candidate
      </Button>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Filter by Vacancy</label>
         <Select value={activeVacancy} onValueChange={onVacancyChange}>
          <SelectTrigger className="w-full bg-green-50 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
            <div className='flex items-center gap-2'>
              <Eye className="h-4 w-4"/>
              <SelectValue placeholder="All Vacancies" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Vacancies</SelectItem>
            {vacancies.map(v => (
              <SelectItem key={v} value={v}>{v}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2 pt-2">
        {statusFilters.map(status => {
            const label = status === "All" ? "All Candidates" : status;
            return (
                <button
                    key={status}
                    onClick={() => onStatusChange(status)}
                    className={cn(
                        "w-full flex justify-between items-center px-3 py-2 rounded-lg text-left text-sm",
                        activeStatus === status ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:bg-muted/50"
                    )}
                >
                <span>{label}</span>
                <span className={cn(
                    "px-2 py-0.5 rounded-full text-xs",
                    activeStatus === status ? "bg-primary/20 text-primary" : "bg-muted"
                )}>{statusCounts[status]}</span>
                </button>
            )
        })}
      </div>
    </div>
  );
}
