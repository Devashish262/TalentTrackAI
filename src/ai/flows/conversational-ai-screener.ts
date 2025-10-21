'use server';

/**
 * @fileOverview A conversational AI screener for conducting initial screening interviews.
 *
 * - conversationalAIScreener - A function that initiates and manages the conversational AI screening process.
 * - ConversationalAIScreenerInput - The input type for the conversationalAIScreener function.
 * - ConversationalAIScreenerOutput - The return type for the conversationalAIScreener function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ConversationalAIScreenerInputSchema = z.object({
  candidateName: z.string().describe('The name of the candidate being interviewed.'),
  jobDescription: z.string().describe('The job description for the position.'),
  questions: z.array(z.string()).describe('An array of pre-set interview questions.'),
  rubric: z.string().describe('The rubric to evaluate candidate answers against.'),
});
export type ConversationalAIScreenerInput = z.infer<typeof ConversationalAIScreenerInputSchema>;

const ConversationalAIScreenerOutputSchema = z.object({
  overallAssessment: z
    .string()
    .describe(
      'An overall assessment of the candidate based on their answers.'
    ),
  detailedFeedback: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
        feedback: z.string(),
      })
    )
    .describe('Detailed feedback for each question and answer.'),
});
export type ConversationalAIScreenerOutput = z.infer<
  typeof ConversationalAIScreenerOutputSchema
>;

// Internal type for simulating the interview
const SimulatedInterviewInputSchema = ConversationalAIScreenerInputSchema.extend({});

// Internal type for the output of the interview simulation
const SimulatedInterviewOutputSchema = z.object({
  answers: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })),
});

// Internal function to simulate a candidate's interview responses
async function simulateInterview(
  input: z.infer<typeof SimulatedInterviewInputSchema>
): Promise<z.infer<typeof SimulatedInterviewOutputSchema>> {
  const answers: { question: string; answer: string }[] = [];
  for (const question of input.questions) {
    const answerResponse = await ai.generate({
      prompt: `You are role-playing as a job candidate named ${input.candidateName}. You are interviewing for a job with the following description: "${input.jobDescription}". Please provide a concise, realistic answer to the following interview question as this candidate would. Question: ${question}`,
    });
    answers.push({ question, answer: answerResponse.text });
  }
  return { answers };
}


// Internal schemas for the evaluation step
const EvaluationInputSchema = z.object({
  candidateName: z.string(),
  jobDescription: z.string(),
  rubric: z.string(),
  interview: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })),
});

const EvaluationOutputSchema = z.object({
  overallAssessment: z.string().describe("An overall assessment of the candidate based on their answers."),
  feedback: z.array(z.object({
      question: z.string(),
      feedback: z.string(),
  })).describe("Detailed feedback for each question and answer.")
});


// Define the evaluation prompt, simplifying the AI's task
const screenerPrompt = ai.definePrompt({
  name: 'conversationalAIScreenerPrompt',
  input: { schema: EvaluationInputSchema },
  output: { schema: EvaluationOutputSchema },
  prompt: `You are an expert HR recruiter evaluating an interview with a candidate named {{candidateName}}.

Job Description:
{{{jobDescription}}}

Evaluation Rubric:
{{{rubric}}}

Interview Transcript:
{{#each interview}}
Question: {{{question}}}
Answer: {{{answer}}}
---
{{/each}}

Based on the rubric and transcript, provide an overall assessment of the candidate and detailed feedback for each question. For the feedback, provide the original question and your feedback on the answer.`,
});


export const conversationalAIScreenerFlow = ai.defineFlow(
  {
    name: 'conversationalAIScreenerFlow',
    inputSchema: ConversationalAIScreenerInputSchema,
    outputSchema: ConversationalAIScreenerOutputSchema,
  },
  async (input) => {
    // 1. Simulate the interview
    const { answers } = await simulateInterview(input);

    // 2. Evaluate the simulated interview
    const { output: evaluationResult } = await screenerPrompt({
      candidateName: input.candidateName,
      jobDescription: input.jobDescription,
      rubric: input.rubric,
      interview: answers,
    });
    
    if (!evaluationResult) {
        throw new Error('AI evaluation failed to return a result.');
    }

    // 3. Combine the results into the final expected format
    const detailedFeedback = answers.map(answer => {
        const feedbackItem = evaluationResult.feedback.find(f => f.question === answer.question);
        return {
            ...answer,
            feedback: feedbackItem?.feedback || "No feedback generated.",
        };
    });

    return {
        overallAssessment: evaluationResult.overallAssessment,
        detailedFeedback,
    };
  }
);

// Wrapper function to be called from the UI
export async function conversationalAIScreener(
  input: ConversationalAIScreenerInput
): Promise<ConversationalAIScreenerOutput> {
  return conversationalAIScreenerFlow(input);
}
