
"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { PerformanceReviewForm } from "./performance-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Star, Loader2 } from "lucide-react";
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from "@/firebase";
import { collection, doc } from 'firebase/firestore';
import type { Employee } from "@/lib/types";


const mockPastReviews = [
    {
        id: "rev1",
        date: "2023-12-15",
        manager: "Team Manager",
        summary: "Exceeded expectations in all key areas, particularly in project leadership and team collaboration. Consistently delivered high-quality work ahead of schedule.",
        rating: 5,
        feedback: "Keep up the excellent work. Focus on mentoring junior developers in the next quarter."
    },
    {
        id: "rev2",
        date: "2023-06-20",
        manager: "Team Manager",
        summary: "Met expectations for the quarter. Strong technical skills but could improve on proactive communication with stakeholders.",
        rating: 4,
        feedback: "Let's work on providing more regular updates to project leads."
    }
];

const EmployeePerformanceView = () => (
    <Card>
        <CardHeader>
            <CardTitle className="font-headline">My Past Reviews</CardTitle>
            <CardDescription>A record of your past performance assessments.</CardDescription>
        </CardHeader>
        <CardContent>
            <Accordion type="single" collapsible className="w-full">
                {mockPastReviews.map((review, index) => (
                    <AccordionItem value={`item-${index}`} key={review.id}>
                        <AccordionTrigger>
                            <div className="flex justify-between w-full pr-4">
                                <span>{review.date} - Review by {review.manager}</span>
                                <div className="flex items-center">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-muted stroke-muted-foreground'}`} />
                                    ))}
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="space-y-3 prose prose-sm max-w-none">
                                <p><strong>Summary:</strong> {review.summary}</p>
                                <p><strong>Feedback:</strong> {review.feedback}</p>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </CardContent>
    </Card>
);

const ManagerPerformanceView = () => (
    <>
      <PageHeader
        title="Performance Review"
        description="Use our AI assistant to help draft comprehensive and unbiased reviews."
      />
      <div className="max-w-4xl mx-auto">
        <PerformanceReviewForm />
      </div>
    </>
);


export default function PerformancePage() {
    const firestore = useFirestore();
    const { user: authUser, isUserLoading } = useUser();

    const userDocRef = useMemoFirebase(() => (firestore && authUser) ? doc(firestore, 'users', authUser.uid) : null, [firestore, authUser]);
    const { data: currentUserData, isLoading: isRoleLoading } = useDoc<Employee>(userDocRef);
    
    const role = currentUserData?.role;

    if (isUserLoading || isRoleLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (role === 'Employee') {
        return (
            <>
                <PageHeader
                    title="My Performance"
                    description="Review your goals and past performance assessments."
                />
                <div className="max-w-4xl mx-auto">
                    <EmployeePerformanceView />
                </div>
            </>
        );
    }
    
    if (role === 'Senior Manager' || role === 'Management Admin') {
        return <ManagerPerformanceView />;
    }

    return null;
}
