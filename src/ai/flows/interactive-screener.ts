'use server';

/**
 * @fileOverview A conversational AI screener that conducts an interactive interview.
 *
 * This flow manages a multi-turn conversation with a candidate, asks questions,
 * and provides an evaluation at the end.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NUMBER_OF_QUESTIONS = 4;

// Define the shape of a single message in the interview
export const InterviewMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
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
            'Constructive feedback on the candidate\'s answer based on the rubric.'
          ),
      })
    )
    .describe('Detailed, question-by-question feedback.'),
});
export type InterviewEvaluation = z.infer<typeof InterviewEvaluationSchema>;

// Define the state of the interview, which is passed between turns
export const InterviewStateSchema = z.object({
  jobDescription: z.string(),
  resume: z.string().optional(),
  messages: z.array(InterviewMessageSchema),
  evaluation: InterviewEvaluationSchema.optional(),
});
export type InterviewState = z.infer<typeof InterviewStateSchema>;

// Input for starting the interview
const StartInterviewInputSchema = z.object({
  jobDescription: z.string(),
  resume: z.string().optional().describe("The candidate's resume as a data URI string."),
});

// ~~~ AI PROMPTS ~~~

const firstQuestionPrompt = ai.definePrompt({
  name: 'firstQuestionPrompt',
  input: {
    schema: z.object({
      jobDescription: z.string(),
      resume: z.string().optional(),
    }),
  },
  prompt: `You are an expert HR recruiter conducting a screening interview.
  
  Job Description:
  "{{{jobDescription}}}"

  {{#if resume}}
  Candidate's Resume is attached.
  {{/if}}

  Your task is to greet the candidate and ask the first interview question. The question should be relevant to the job description and the resume if provided. Keep the greeting friendly and professional.`,
});

const nextQuestionPrompt = ai.definePrompt({
  name: 'nextQuestionPrompt',
  input: { schema: InterviewStateSchema },
  prompt: `You are an expert HR recruiter conducting a screening interview.

  This is an ongoing interview. Here is the context:
  - Job Description: "{{jobDescription}}"
  {{#if resume}}- The candidate's resume is attached.{{/if}}

  So far, the conversation has been:
  {{#each messages}}
  {{#if (eq role 'model')}}Interviewer: {{content}}{{/if}}
  {{#if (eq role 'user')}}Candidate: {{content}}{{/if}}
  {{/each}}
  
  Your task is to ask the next relevant interview question. Do not repeat previous questions.`,
});

const evaluationPrompt = ai.definePrompt({
  name: 'evaluationPrompt',
  input: {
    schema: z.object({
      jobDescription: z.string(),
      transcript: z.array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      ),
    }),
  },
  output: { schema: InterviewEvaluationSchema },
  prompt: `You are an expert HR recruiter. Your task is to evaluate a candidate's screening interview based on the provided transcript and job description.

  Job Description:
  "{{{jobDescription}}}"
  
  Interview Transcript:
  {{#each transcript}}
  Question: {{{question}}}
  Answer: {{{answer}}}
  ---
  {{/each}}

  Provide a comprehensive overall assessment of the candidate. Then, provide detailed, constructive feedback for each question and answer pair.
  `,
});

// ~~~ AI FLOWS ~~~

export const startInterview = ai.defineFlow(
  {
    name: 'startInterviewFlow',
    inputSchema: StartInterviewInputSchema,
    outputSchema: InterviewStateSchema,
  },
  async (input) => {
    const { output: firstQuestion } = await firstQuestionPrompt({
        ...input,
        resume: input.resume ? 'Resume is attached' : undefined,
    }, {
        model: ai.getModel('googleai/gemini-2.5-flash', {
            tools: input.resume ? [ai.tool('googleai/media-retrieval')] : []
        }),
    });
    const firstMessage: InterviewMessage = {
      role: 'model',
      content: firstQuestion,
    };
    return {
      ...input,
      messages: [firstMessage],
    };
  }
);

export const postAnswer = ai.defineFlow(
  {
    name: 'postAnswerFlow',
    inputSchema: InterviewStateSchema,
    outputSchema: InterviewStateSchema,
  },
  async (state) => {
    const questionsAsked = state.messages.filter(
      (m) => m.role === 'model'
    ).length;

    // If we have asked enough questions, evaluate the interview
    if (questionsAsked >= NUMBER_OF_QUESTIONS) {
      const transcript: { question: string; answer: string }[] = [];
      for (let i = 0; i < state.messages.length; i += 2) {
        const question = state.messages[i]?.content;
        const answer = state.messages[i + 1]?.content;
        if (question && answer) {
          transcript.push({ question, answer });
        }
      }

      const { output: evaluation } = await evaluationPrompt({
        jobDescription: state.jobDescription,
        transcript,
      });

      const finalMessage: InterviewMessage = {
        role: 'model',
        content:
          'Thank you for your time. That’s all the questions I have for now. We will be in touch with the next steps.',
      };

      return {
        ...state,
        messages: [...state.messages, finalMessage],
        evaluation,
      };
    }
    // Otherwise, ask the next question
    else {
      const { output: nextQuestion } = await nextQuestionPrompt(state, {
         model: ai.getModel('googleai/gemini-2.5-flash', {
            tools: state.resume ? [ai.tool('googleai/media-retrieval')] : []
        }),
      });

      const nextMessage: InterviewMessage = {
        role: 'model',
        content: nextQuestion,
      };

      return {
        ...state,
        messages: [...state.messages, nextMessage],
      };
    }
  }
);
