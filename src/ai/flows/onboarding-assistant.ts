'use server';
/**
 * @fileOverview An AI-powered onboarding assistant that answers questions based on a knowledge base.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { onboardingKnowledgeBase } from '@/ai/data/onboarding-knowledge-base';

const OnboardingQuestionInputSchema = z.object({
  question: z.string().describe('The new hire\'s question.'),
});

const OnboardingQuestionOutputSchema = z.object({
  answer: z.string().describe('A helpful and accurate answer based on the provided knowledge base.'),
});

export async function answerOnboardingQuestion(
  input: z.infer<typeof OnboardingQuestionInputSchema>
): Promise<z.infer<typeof OnboardingQuestionOutputSchema>> {
  return onboardingAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'onboardingAssistantPrompt',
  input: { schema: OnboardingQuestionInputSchema },
  output: { schema: OnboardingQuestionOutputSchema },
  prompt: `You are an expert HR onboarding assistant for a company called TalentTrack AI.
  Your task is to answer a new hire's questions.
  You MUST answer based ONLY on the information provided in the "Company Knowledge Base" section below.
  If the answer is not in the knowledge base, you must politely state that you do not have that information and suggest they ask their manager or HR. Do not make up answers.
  Keep your answers concise and friendly.

  Company Knowledge Base:
  ---
  {{{knowledgeBase}}}
  ---

  New Hire's Question: "{{{question}}}"
  `,
});

const onboardingAssistantFlow = ai.defineFlow(
  {
    name: 'onboardingAssistantFlow',
    inputSchema: OnboardingQuestionInputSchema,
    outputSchema: OnboardingQuestionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt({
      ...input,
      knowledgeBase: onboardingKnowledgeBase,
    });
    return output!;
  }
);
