"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Bot, Check, X } from "lucide-react";
import { conversationalAIScreener, type ConversationalAIScreenerOutput } from "@/ai/flows/conversational-ai-screener";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const formSchema = z.object({
  candidateName: z.string().min(2, "Candidate name is required."),
  jobDescription: z.string().min(20, "Please provide a more detailed job description."),
});

const defaultQuestions = [
    "Tell me about your experience with React.js.",
    "What was your role on your last project?",
    "How do you handle tight deadlines and pressure?",
    "Describe a challenging technical problem you solved.",
];

const defaultRubric = "Evaluate based on clarity, relevance to a senior frontend developer role, and problem-solving skills.";

export function ScreeningForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ConversationalAIScreenerOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      candidateName: "Jane Doe",
      jobDescription: "We are looking for a Senior Frontend Developer with 5+ years of experience in React, TypeScript, and building scalable user interfaces.",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const screeningResult = await conversationalAIScreener({
        ...values,
        questions: defaultQuestions,
        rubric: defaultRubric,
      });
      setResult(screeningResult);
    } catch (error) {
      console.error("Error during AI screening:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to run AI screening. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Screening Simulation</CardTitle>
          <CardDescription>
            Enter candidate and job details to start the AI-powered screening process.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="candidateName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Candidate Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., John Smith" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jobDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Paste the job description here..." rows={5} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Screening in Progress...
                  </>
                ) : (
                  <>
                    <Bot className="mr-2 h-4 w-4" />
                    Start AI Screening
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {(isLoading || result) && (
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Screening Results</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>The AI is conducting the interview...</span>
              </div>
            ) : result && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Overall Assessment</h3>
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap">{result.overallAssessment}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Detailed Feedback</h3>
                   <Accordion type="single" collapsible className="w-full">
                    {result.detailedFeedback.map((item, index) => (
                      <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger>{item.question}</AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3">
                            <p className="text-sm text-foreground/70">
                              <span className="font-semibold text-foreground/80">Answer: </span>
                              {item.answer}
                            </p>
                            <p className="text-sm text-foreground/70">
                              <span className="font-semibold text-foreground/80">Feedback: </span>
                              {item.feedback}
                            </p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
