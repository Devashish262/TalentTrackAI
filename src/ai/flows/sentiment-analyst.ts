'use server';
/**
 * @fileOverview An AI flow for analyzing employee sentiment from feedback.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const SentimentAnalysisInputSchema = z.object({
  feedbackData: z.string().describe('A collection of raw text feedback from employees.'),
});
export type SentimentAnalysisInput = z.infer<typeof SentimentAnalysisInputSchema>;

const SentimentAnalysisOutputSchema = z.object({
  overallSentiment: z
    .enum(['Positive', 'Negative', 'Neutral'])
    .describe('The overall sentiment of the provided feedback.'),
  commonThemes: z.array(z.string()).describe('A list of common themes or issues mentioned in the feedback.'),
  suggestions: z.array(z.string()).describe('A list of actionable suggestions for improving employee morale.'),
});
export type SentimentAnalysisOutput = z.infer<typeof SentimentAnalysisOutputSchema>;

export async function analyzeSentiment(
  input: SentimentAnalysisInput
): Promise<SentimentAnalysisOutput> {
  return sentimentAnalystFlow(input);
}

const sentimentAnalystPrompt = ai.definePrompt({
  name: 'sentimentAnalystPrompt',
  input: { schema: SentimentAnalysisInputSchema },
  output: { schema: SentimentAnalysisOutputSchema },
  prompt: `You are an expert HR sentiment analyst.
  Analyze the following feedback messages from employees and determine:
  1. Overall sentiment (Positive, Negative, Neutral)
  2. Common themes or issues mentioned
  3. Suggestions for improving employee morale.

  Feedback Data:
  ---
  {{{feedbackData}}}
  ---
  `,
});

const sentimentAnalystFlow = ai.defineFlow(
  {
    name: 'sentimentAnalystFlow',
    inputSchema: SentimentAnalysisInputSchema,
    outputSchema: SentimentAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await sentimentAnalystPrompt(input);
    return output!;
  }
);
