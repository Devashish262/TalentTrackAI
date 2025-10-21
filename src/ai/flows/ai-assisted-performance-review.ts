'use server';
/**
 * @fileOverview An AI-assisted performance review tool.
 *
 * - aiAssistedPerformanceReview - A function that generates a performance review paragraph based on bullet points.
 * - AIAssistedPerformanceReviewInput - The input type for the aiAssistedPerformanceReview function.
 * - AIAssistedPerformanceReviewOutput - The return type for the aiAssistedPerformanceReview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIAssistedPerformanceReviewInputSchema = z.object({
  bulletPoints: z
    .string()
    .describe('A list of bullet points summarizing the employee performance.'),
});
export type AIAssistedPerformanceReviewInput = z.infer<
  typeof AIAssistedPerformanceReviewInputSchema
>;

const AIAssistedPerformanceReviewOutputSchema = z.object({
  reviewParagraph: z
    .string()
    .describe('A structured and unbiased performance review paragraph.'),
});
export type AIAssistedPerformanceReviewOutput = z.infer<
  typeof AIAssistedPerformanceReviewOutputSchema
>;

export async function aiAssistedPerformanceReview(
  input: AIAssistedPerformanceReviewInput
): Promise<AIAssistedPerformanceReviewOutput> {
  return aiAssistedPerformanceReviewFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiAssistedPerformanceReviewPrompt',
  input: {schema: AIAssistedPerformanceReviewInputSchema},
  output: {schema: AIAssistedPerformanceReviewOutputSchema},
  prompt: `You are an HR assistant. Your task is to generate a performance review paragraph based on the bullet points provided by the manager.

  Be structured, unbiased and comprehensive.

  Bullet Points: {{{bulletPoints}}}`,
});

const aiAssistedPerformanceReviewFlow = ai.defineFlow(
  {
    name: 'aiAssistedPerformanceReviewFlow',
    inputSchema: AIAssistedPerformanceReviewInputSchema,
    outputSchema: AIAssistedPerformanceReviewOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
