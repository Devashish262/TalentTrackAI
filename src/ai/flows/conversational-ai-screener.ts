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
  overallAssessment: z.string().describe('An overall assessment of the candidate based on their answers.'),
  detailedFeedback: z.record(z.string(), z.string()).describe('Detailed feedback on each answer, keyed by the question.'),
});
export type ConversationalAIScreenerOutput = z.infer<typeof ConversationalAIScreenerOutputSchema>;

export async function conversationalAIScreener(input: ConversationalAIScreenerInput): Promise<ConversationalAIScreenerOutput> {
  return conversationalAIScreenerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'conversationalAIScreenerPrompt',
  input: {schema: ConversationalAIScreenerInputSchema},
  output: {schema: ConversationalAIScreenerOutputSchema},
  prompt: `You are an expert HR recruiter conducting an initial screening interview with {{candidateName}}. Evaluate the candidate's answers to the following questions based on the provided rubric.\n\nJob Description: {{{jobDescription}}}\n\nRubric: {{{rubric}}}\n\nQuestions and Answers:\n{{#each questions as |question|}}\n  Question: {{{question}}}\n  Answer: {{lookup ../candidateAnswers question}}\n{{/each}}\n\nProvide an overall assessment of the candidate and detailed feedback for each answer.\n\nOverall Assessment: \n{{{overallAssessment}}}\n\nDetailed Feedback:\n{{{detailedFeedback}}}`,
});

const conversationalAIScreenerFlow = ai.defineFlow(
  {
    name: 'conversationalAIScreenerFlow',
    inputSchema: ConversationalAIScreenerInputSchema,
    outputSchema: ConversationalAIScreenerOutputSchema,
  },
  async input => {
    // Simulate the conversational aspect by generating answers for each question
    const candidateAnswers: Record<string, string> = {};
    for (const question of input.questions) {
      const answerResponse = await ai.generate({
        prompt: `Answer the following question as if you were ${input.candidateName}, trying to get a job described as: ${input.jobDescription}. Question: ${question}`,
      });
      candidateAnswers[question] = answerResponse.text;
    }

    const {output} = await prompt({
      ...input,
      candidateAnswers,
      overallAssessment: '', // Let the prompt fill this
      detailedFeedback: {},
    });
    return output!;
  }
);
