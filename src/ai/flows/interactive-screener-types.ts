import { z } from 'zod';

export const AudioAnalysisResultSchema = z.object({
  transcription: z.string().describe('The verbatim transcription of the audio.'),
  tone: z
    .enum(['confident', 'nervous', 'enthusiastic', 'neutral', 'anxious', 'calm'])
    .describe("The primary emotional tone of the speaker."),
  speakingPace: z
    .enum(['slow', 'normal', 'fast'])
    .describe('The speaking pace of the candidate.'),
});
export type AudioAnalysisResult = z.infer<typeof AudioAnalysisResultSchema>;

// Define the shape of a single message in the interview
export const InterviewMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
  audioAnalysis: AudioAnalysisResultSchema.optional().describe(
    'Analysis of the user\'s tone and pace, if the input was audio.'
  ),
});
export type InterviewMessage = z.infer<typeof InterviewMessageSchema>;

// Define the shape of the evaluation at the end of the interview
export const InterviewEvaluationSchema = z.object({
  overallAssessment: z
    .string()
    .describe('A comprehensive, overall assessment of the candidate.'),
  detailedFeedback: z
    .array(
      z.object({
        question: z.string().describe('The interview question that was asked.'),
        answer: z.string().describe("The candidate's answer."),
        feedback: z
          .string()
          .describe(
            "Constructive feedback on the candidate's answer based on the rubric."
          ),
        toneAnalysis: z.string().optional().describe("An analysis of the candidate's tone during the answer.")
      })
    )
    .describe('Detailed, question-by-question feedback.'),
});
export type InterviewEvaluation = z.infer<typeof InterviewEvaluationSchema>;

// Input for starting the interview
export const StartInterviewInputSchema = z.object({
  jobDescription: z.string(),
  interviewType: z.enum(['technical', 'behavioural']),
  resume: z.string().optional().describe("The candidate's resume as a data URI string."),
});

// Define the state of the interview, which is passed between turns
export const InterviewStateSchema = z.object({
  jobDescription: z.string(),
  interviewType: z.enum(['technical', 'behavioural']),
  resume: z.string().optional(),
  messages: z.array(InterviewMessageSchema),
  evaluation: InterviewEvaluationSchema.optional(),
});
export type InterviewState = z.infer<typeof InterviewStateSchema>;
