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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Sparkles, Download } from "lucide-react";
import { aiAssistedPerformanceReview } from "@/ai/flows/ai-assisted-performance-review";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";

const formSchema = z.object({
  bulletPoints: z.string().min(10, {
    message: "Please provide at least a few bullet points.",
  }),
});

export function PerformanceReviewForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [review, setReview] = useState("");
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bulletPoints: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setReview("");
    try {
      const result = await aiAssistedPerformanceReview({
        bulletPoints: values.bulletPoints,
      });
      setReview(result.reviewParagraph);
    } catch (error) {
      console.error("Error generating performance review:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to generate performance review. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleDownloadPdf = () => {
    if (!review) return;

    const doc = new jsPDF();
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("AI-Generated Performance Review", 105, 20, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    const splitText = doc.splitTextToSize(review, 180);
    doc.text(splitText, 15, 40);
    
    doc.save("performance-review.pdf");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Review Generator</CardTitle>
          <CardDescription>
            Enter bullet points about an employee's performance. The AI will
            draft a structured review paragraph for you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="bulletPoints"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Performance Summary (Bullet Points)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={
                          "- Led 2 projects to successful completion\n- Excellent team communication skills\n- Missed 1 project deadline in Q2"
                        }
                        rows={6}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a mix of strengths and areas for improvement.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Review
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {(isLoading || review) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1.5">
                <CardTitle className="font-headline">AI-Generated Review Draft</CardTitle>
                <CardDescription>Review the draft below and download it as a PDF.</CardDescription>
            </div>
            <Button variant="outline" size="icon" onClick={handleDownloadPdf} disabled={!review}>
                <Download className="h-4 w-4" />
                <span className="sr-only">Download PDF</span>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>The AI is writing the review...</span>
              </div>
            ) : (
              <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
                {review}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
