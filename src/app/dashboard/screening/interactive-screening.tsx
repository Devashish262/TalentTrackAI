"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Loader2,
  Bot,
  SendHorizonal,
  Upload,
  User,
  Mic,
  MicOff,
  StopCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  startInterview,
  postAnswer,
} from "@/ai/flows/interactive-screener";
import {
  analyzeAudioResponse,
  type AudioAnalysisResult,
} from "@/ai/flows/audio-analysis";
import { 
  type InterviewState,
  type InterviewMessage,
  type InterviewEvaluation,
  StartInterviewInputSchema,
 } from "@/ai/flows/interactive-screener-types";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const formSchema = StartInterviewInputSchema.extend({
  resumeFile: z.any().optional(),
});

type ScreeningFormValues = z.infer<typeof formSchema>;

export function InteractiveScreening() {
  const [interviewState, setInterviewState] = useState<InterviewState | null>(null);
  const [messages, setMessages] = useState<InterviewMessage[]>([]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [evaluation, setEvaluation] = useState<InterviewEvaluation | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const form = useForm<ScreeningFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      jobDescription:
        "We are looking for a Senior Frontend Developer with 5+ years of experience in React, TypeScript, and building scalable user interfaces.",
      interviewType: "behavioural",
    },
  });

  const fileRef = form.register("resumeFile");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
    } else {
      setFileName(null);
    }
  };
  
  const getFileAsDataURI = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleStartInterview(values: ScreeningFormValues) {
    setIsLoading(true);
    setMessages([]);
    setEvaluation(null);

    let resumeDataUri: string | undefined = undefined;
    const file = values.resumeFile?.[0];

    if (file) {
        try {
            resumeDataUri = await getFileAsDataURI(file);
        } catch (error) {
            console.error("Error reading file:", error);
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to read the resume file. Please try again.",
            });
            setIsLoading(false);
            return;
        }
    }

    try {
      const initialState = await startInterview({
        jobDescription: values.jobDescription,
        interviewType: values.interviewType,
        resume: resumeDataUri,
      });
      setInterviewState(initialState);
      setMessages(initialState.messages);
    } catch (error) {
      console.error("Error starting interview:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to start AI interview. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function processAndPostAnswer(
    content: string,
    audioAnalysis?: AudioAnalysisResult
  ) {
    if (!interviewState) return;

    setIsLoading(true);
    setUserInput('');

    const userMessage: InterviewMessage = {
      role: 'user',
      content,
      audioAnalysis,
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);

    try {
      const nextState = await postAnswer({
        ...interviewState,
        messages: currentMessages,
      });

      setInterviewState(nextState);
      if (nextState.evaluation) {
        setEvaluation(nextState.evaluation);
      }
      setMessages(nextState.messages);
    } catch (error) {
      console.error('Error posting answer:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to process your answer. Please try again.',
      });
      // Restore previous state if sending fails
      setUserInput(content);
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSendTextAnswer(e: FormEvent) {
    e.preventDefault();
    if (userInput.trim() === "") return;
    await processAndPostAnswer(userInput);
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioDataUri = await getFileAsDataURI(audioBlob as File);
        
        setIsLoading(true);
        toast({ title: 'Analyzing audio...', description: 'Please wait while we transcribe and analyze your response.' });

        try {
          const result = await analyzeAudioResponse({ audio: audioDataUri });
          await processAndPostAnswer(result.transcription, result);
        } catch (error) {
            console.error('Error analyzing audio:', error);
             toast({
                variant: 'destructive',
                title: 'Audio Analysis Failed',
                description: 'Could not analyze the audio. Please try again.',
            });
            setIsLoading(false);
        }
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast({
        variant: 'destructive',
        title: 'Microphone Access Denied',
        description:
          'Please allow microphone access in your browser settings to use this feature.',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const isInterviewFinished = !!evaluation;
  const isInterviewStarted = !!interviewState;

  if (!isInterviewStarted) {
    return (
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline">
            Prepare for the Interview
          </CardTitle>
          <CardDescription>
            Provide the job details and an optional resume to begin the
            AI-powered screening.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleStartInterview)}
              className="space-y-6"
            >
              <FormField
                control={form.control}
                name="interviewType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interview Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an interview type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="behavioural">Behavioural Interview</SelectItem>
                        <SelectItem value="technical">Technical Interview</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the type of interview the AI will conduct.
                    </FormDescription>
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
                      <Textarea
                        placeholder="Paste the job description here..."
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="resumeFile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Resume (Optional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                          onClick={() =>
                            document.getElementById("resume-upload")?.click()
                          }
                        >
                          <Upload className="mr-2 h-4 w-4" />
                          {fileName || "Upload a PDF or TXT file"}
                        </Button>
                        <Input
                          id="resume-upload"
                          type="file"
                          className="hidden"
                          accept=".pdf,.txt,.doc,.docx"
                          {...fileRef}
                          onChange={handleFileChange}
                        />
                      </div>
                    </FormControl>
                    <FormDescription>
                      The AI will ask questions based on the resume.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Bot className="mr-2 h-4 w-4" />
                )}
                Start Interview
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="flex flex-col h-[calc(100vh-300px)]">
        <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-4",
                message.role === "user" && "justify-end"
              )}
            >
              {message.role === "model" && (
                <Avatar className="h-9 w-9 border">
                  <AvatarFallback>
                    <Bot size={20} />
                  </AvatarFallback>
                </Avatar>
              )}
              <div
                className={cn(
                  "max-w-md rounded-lg px-4 py-3 text-sm whitespace-pre-wrap",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                )}
              >
                <p>{message.content}</p>
                {message.audioAnalysis && (
                   <div className="mt-2 pt-2 border-t border-primary/20">
                     <p className="text-xs text-primary-foreground/80">
                       Tone: <span className="font-semibold capitalize">{message.audioAnalysis.tone}</span>, 
                       Pace: <span className="font-semibold capitalize">{message.audioAnalysis.speakingPace}</span>
                     </p>
                   </div>
                )}
              </div>
              {message.role === "user" && (
                <Avatar className="h-9 w-9 border">
                  <AvatarFallback>
                    <User size={20} />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
             <div className="flex items-start gap-4">
                 <Avatar className="h-9 w-9 border">
                  <AvatarFallback>
                    <Bot size={20} />
                  </AvatarFallback>
                </Avatar>
                <div className="max-w-md rounded-lg px-4 py-3 text-sm bg-muted flex items-center">
                    <Loader2 className="h-4 w-4 animate-spin" />
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>
        {!isInterviewFinished && (
          <div className="border-t p-4">
            <form
              onSubmit={handleSendTextAnswer}
              className="flex items-center gap-2"
            >
              <Input
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Type your answer or use the microphone..."
                className="flex-1"
                autoComplete="off"
                disabled={isLoading || isRecording}
              />
              <Button type="button" size="icon" variant={isRecording ? 'destructive' : 'outline'} onClick={toggleRecording} disabled={isLoading}>
                {isRecording ? <StopCircle className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                <span className="sr-only">{isRecording ? 'Stop recording' : 'Start recording'}</span>
              </Button>
              <Button type="submit" size="icon" disabled={isLoading || isRecording}>
                <SendHorizonal className="h-4 w-4" />
                <span className="sr-only">Send</span>
              </Button>
            </form>
            {isRecording && <p className="text-xs text-center text-destructive mt-2 animate-pulse">Recording audio...</p>}
          </div>
        )}
      </Card>
      {isInterviewFinished && evaluation && (
         <Card>
          <CardHeader>
            <CardTitle className="font-headline">Screening Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Overall Assessment</h3>
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap">{evaluation.overallAssessment}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">Detailed Feedback</h3>
                   <Accordion type="single" collapsible className="w-full">
                    {evaluation.detailedFeedback.map((item, index) => (
                      <AccordionItem value={`item-${index}`} key={index}>
                        <AccordionTrigger>{item.question}</AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3">
                            <p className="text-sm text-foreground/70">
                              <span className="font-semibold text-foreground/80">Answer: </span>
                              {item.answer}
                            </p>
                             {item.toneAnalysis && (
                              <p className="text-sm text-foreground/70">
                                <span className="font-semibold text-foreground/80">Tone Analysis: </span>
                                {item.toneAnalysis}
                              </p>
                            )}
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
