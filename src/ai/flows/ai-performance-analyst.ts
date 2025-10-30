
'use server';
/**
 * @fileOverview An AI flow for generating detailed employee performance evaluations.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// Input schema for the performance evaluation flow
const PerformanceAnalystInputSchema = z.object({
  employeeName: z.string().describe('The name of the employee being evaluated.'),
  employeeRole: z.string().describe('The role or job title of the employee.'),
  taskCompletionRate: z.number().describe('The percentage of tasks completed by the employee.'),
  feedbackScore: z.number().describe('The average feedback score from peers and managers, out of 5.'),
  deadlinesMissed: z.number().describe('The number of deadlines the employee has missed.'),
  attendanceRate: z.number().describe('The attendance rate of the employee as a percentage.'),
  managerNotes: z.string().describe('Qualitative feedback and notes from the manager.'),
  projectOutcomes: z.string().describe('A summary of outcomes from projects the employee was involved in.'),
});
export type PerformanceAnalystInput = z.infer<typeof PerformanceAnalystInputSchema>;

// Output schema for the AI-generated evaluation
const AIPerformanceEvaluationSchema = z.object({
  summary: z.string().describe("A brief overview of the employee’s overall performance, attitude, and contribution."),
  strengths: z.array(z.string()).describe("A list of top 3–4 skills or behavioral traits where the employee excels."),
  improvements: z.array(z.string()).describe("A list of 2–3 areas that need attention or improvement."),
  recommendations: z.array(z.string()).describe("A list of 2–3 personalized learning or development programs."),
  rating: z.number().describe("An overall performance rating out of 5, based on the provided data."),
});
export type AIPerformanceEvaluation = z.infer<typeof AIPerformanceEvaluationSchema>;

/**
 * A Genkit flow that takes employee performance data and generates a structured evaluation.
 * @param input The performance data for the employee.
 * @returns A detailed, AI-generated performance report.
 */
export async function generateAIPerformanceEvaluation(
  input: PerformanceAnalystInput
): Promise<AIPerformanceEvaluation> {
  return performanceAnalystFlow(input);
}

// Define the AI prompt with the specified structure
const performanceAnalystPrompt = ai.definePrompt({
  name: 'performanceAnalystPrompt',
  input: { schema: PerformanceAnalystInputSchema },
  output: { schema: AIPerformanceEvaluationSchema },
  prompt: `You are an AI HR Analyst assisting in employee performance evaluation.

Analyze the following employee performance data and provide a detailed report in structured sections. Be objective, data-driven, and concise in your response.

Employee Data:
Name: {{employeeName}}
Role: {{employeeRole}}
Task Completion Rate: {{taskCompletionRate}}%
Feedback Score: {{feedbackScore}}/5
Deadlines Missed: {{deadlinesMissed}}
Attendance Rate: {{attendanceRate}}%
Manager Notes: "{{managerNotes}}"
Project Outcomes: "{{projectOutcomes}}"

Based on this data, generate a report with the following sections:
1.  **Performance Summary:** Brief overview of the employee’s overall performance, attitude, and contribution.
2.  **Key Strengths:** List top 3–4 skills or behavioral traits where the employee excels.
3.  **Areas of Improvement:** Mention 2–3 areas that need attention or improvement.
4.  **Training & Skill Recommendations:** Suggest 2–3 personalized learning or development programs (e.g., communication, leadership, technical upskilling, time management).
5.  **Performance Rating:** Give an overall performance rating out of 5 based on the data.
`,
});

// Define the Genkit flow
const performanceAnalystFlow = ai.defineFlow(
  {
    name: 'performanceAnalystFlow',
    inputSchema: PerformanceAnalystInputSchema,
    outputSchema: AIPerformanceEvaluationSchema,
  },
  async (input) => {
    const { output } = await performanceAnalystPrompt(input);
    return output!;
  }
);
