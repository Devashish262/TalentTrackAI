
"use client";

import { useState } from "react";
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
import { Loader2, Sparkles, WandSparkles, FileQuestion, MessageSquareQuote } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { analyzeSentiment, type SentimentAnalysisOutput } from "@/ai/flows/sentiment-analyst";
import { Badge } from "@/components/ui/badge";

const defaultFeedback = `
- "The workload has been too high lately."
- "My manager has been very supportive, which has been great."
- "I feel my career growth is slow here."
- "The new hybrid work policy is a fantastic improvement."
- "Communication between departments could be better."
- "I'm excited about the new projects we're starting."
`.trim();

export function SentimentAnalysisCard() {
  const [feedback, setFeedback] = useState(defaultFeedback);
  const [analysis, setAnalysis] = useState<SentimentAnalysisOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!feedback.trim()) {
      toast({
        variant: "destructive",
        title: "Feedback is empty",
        description: "Please enter some employee feedback to analyze.",
      });
      return;
    }
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const result = await analyzeSentiment({ feedbackData: feedback });
      setAnalysis(result);
    } catch (error) {
      console.error("Error analyzing sentiment:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "The AI service could not be reached. Please try again.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSentimentBadgeVariant = (sentiment: string | undefined): "default" | "destructive" | "secondary" => {
    switch (sentiment) {
      case "Positive":
        return "default";
      case "Negative":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <WandSparkles />
            AI-Powered Sentiment Analysis
        </CardTitle>
        <CardDescription>
          Paste anonymous employee feedback to get AI-driven insights on
          morale, common themes, and suggestions for improvement.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="feedback-input">Employee Feedback Data</Label>
          <Textarea
            id="feedback-input"
            rows={6}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Paste feedback here..."
          />
        </div>
        <Button onClick={handleAnalyze} disabled={isAnalyzing}>
          {isAnalyzing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Analyze Feedback
        </Button>

        {(isAnalyzing || analysis) && (
            <div className="border-t pt-4 mt-4 space-y-6">
                {isAnalyzing ? (
                    <div className="flex items-center justify-center text-muted-foreground">
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        <p>AI is analyzing the feedback...</p>
                    </div>
                ) : analysis && (
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="m-0 font-semibold">Analysis Results</h4>
                            <Badge variant={getSentimentBadgeVariant(analysis.overallSentiment)}>
                                {analysis.overallSentiment}
                            </Badge>
                        </div>
                        
                        <div>
                            <h5 className="flex items-center gap-2"><FileQuestion size={16}/> Common Themes</h5>
                            <ul className="text-muted-foreground">
                                {analysis.commonThemes.map((theme, i) => (
                                    <li key={`theme-${i}`}>{theme}</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                             <h5 className="flex items-center gap-2"><MessageSquareQuote size={16}/> Suggestions for Improvement</h5>
                             <ul className="text-muted-foreground">
                                {analysis.suggestions.map((suggestion, i) => (
                                    <li key={`suggestion-${i}`}>{suggestion}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        )}
      </CardContent>
    </Card>
  );
}
