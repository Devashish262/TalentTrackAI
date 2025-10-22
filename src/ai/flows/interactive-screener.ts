'use server';

/**
 * @fileOverview A conversational AI screener that conducts an interactive interview.
 *
 * This flow manages a multi-turn conversation with a candidate, asks questions,
 * and provides an evaluation at the end. It can also browse links in a resume.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  InterviewMessage,
  InterviewStateSchema,
  InterviewEvaluationSchema,
  StartInterviewInputSchema,
  InterviewState,
} from './interactive-screener-types';

const NUMBER_OF_QUESTIONS = 4;

// ~~~ AI TOOLS ~~~

const browseUrl = ai.defineTool(
  {
    name: 'browseUrl',
    description:
      'Fetches the content of a URL and returns a summary. Use this to analyze links found in the resume, like portfolios or GitHub profiles.',
    inputSchema: z.object({ url: z.string().url() }),
    outputSchema: z.string(),
  },
  async ({ url }) => {
    console.log(`AI is browsing URL: ${url}`);
    // In a real-world scenario, you would fetch and parse the URL content.
    // For this example, we'll return a simulated summary based on the URL.
    if (url.includes('github.com')) {
      return 'The content of the GitHub profile shows several projects, including a React-based e-commerce site and a Python script for data analysis. The candidate seems proficient in frontend development and has some data science skills.';
    }
    if (url.includes('linkedin.com')) {
      return 'The LinkedIn profile highlights experience in project management and team leadership, with endorsements for skills in Agile methodologies.';
    }
    if (url.includes('behance.net') || url.includes('dribbble.com')) {
      return 'The portfolio showcases a strong visual design sense, with projects focused on mobile UI/UX for lifestyle apps.';
    }
    return "The link contains the user's personal portfolio, showing various projects related to the job description.";
  }
);


// ~~~ AI PROMPTS ~~~

const firstQuestionPrompt = ai.definePrompt({
  name: 'firstQuestionPrompt',
  input: {
    schema: z.object({
      jobDescription: z.string(),
      interviewType: z.enum(['technical', 'behavioural']),
      resume: z.string().optional(),
    }),
  },
  prompt: `You are an expert HR recruiter conducting a screening interview. Your task is to greet the candidate and ask the first interview question.
  
  Job Description:
  "{{{jobDescription}}}"

  {{#if resume}}
  The candidate's resume is attached. Analyze the full text content of the resume. If you find any links (like a GitHub profile or portfolio), use the 'browseUrl' tool to analyze them and gain more context.
  {{/if}}

  The interview type is '{{interviewType}}'.

  {{#if resume}}
  The candidate's resume is attached. Analyze the full text content of the resume. If you find any links (like a GitHub profile or portfolio), use the 'browseUrl' tool to analyze them and gain more context.
  {{/if}}

  This is a {{interviewType}} interview.
  {{#if (this.interviewType == 'behavioural')}}
  This is a behavioural interview. DO NOT ask technical questions. Ask an open-ended question to assess a soft skill like teamwork, problem-solving, leadership, or conflict resolution. The question should prompt the candidate to tell a story about their past experiences (e.g., "Tell me about a time when...").
  {{/if}}
  {{#if (this.interviewType == 'technical')}}
  This is a technical interview. Ask a question that assesses a hard skill or technical competency relevant to the job description. This could be a conceptual question ("What is the difference between..."), a practical coding question, or a system design question.
  {{/if}}

  Formulate your first question based on the job requirements and all the information you have gathered. Keep the greeting friendly and professional.`,
});

const nextQuestionPrompt = ai.definePrompt({
  name: 'nextQuestionPrompt',
  input: { schema: InterviewStateSchema },
  prompt: `You are an expert HR recruiter continuing an ongoing screening interview.

  This is a '{{interviewType}}' interview.
  - Job Description: "{{jobDescription}}"
  {{#if resume}}
  - The candidate's resume is attached. If you find any new links you haven't analyzed yet, use the 'browseUrl' tool to get more context.
  {{/if}}

  The conversation so far:
  {{#each messages}}
    - {{role}}: {{content}}
  {{/each}}
  
  Your task is to ask the next relevant interview question. Do not repeat previous questions.

  This is a {{interviewType}} interview.
  {{#if (this.interviewType == 'behavioural')}}
  This is a behavioural interview. DO NOT ask technical questions. Ask an open-ended question to assess a soft skill like teamwork, problem-solving, leadership, or conflict resolution. The question should prompt the candidate to tell a story about their past experiences (e.g., "Describe a situation where...").
  {{/if}}
  {{#if (this.interviewType == 'technical')}}
  This is a technical interview. Ask a question that assesses a hard skill or technical competency relevant to the job description and the conversation so far. This could be a conceptual question, a practical coding challenge, a debugging problem, or a system design question.
  {{/if}}
  `,
});

const evaluationPrompt = ai.definePrompt({
  name: 'evaluationPrompt',
  input: {
    schema: z.object({
      jobDescription: z.string(),
      interviewType: z.enum(['technical', 'behavioural']),
      transcript: z.array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      ),
    }),
  },
  output: { schema: InterviewEvaluationSchema },
  prompt: `You are an expert HR recruiter. Your task is to evaluate a candidate's screening interview based on the provided transcript, job description, and interview type.

  Job Description:
  "{{{jobDescription}}}"
  
  Interview Type: '{{interviewType}}'

  Interview Transcript:
  {{#each transcript}}
  Question: {{{question}}}
  Answer: {{{answer}}}
  ---
  {{/each}}

  Provide a comprehensive overall assessment of the candidate based on the '{{interviewType}}' context. Then, provide detailed, constructive feedback for each question and answer pair.
  `,
});

// ~~~ AI FLOWS ~~~

export async function startInterview(
  input: z.infer<typeof StartInterviewInputSchema>
): Promise<InterviewState> {
  const response = await firstQuestionPrompt(
    {
      ...input,
    },
    {
      model: 'googleai/gemini-2.5-flash',
      tools: [browseUrl],
    }
  );
  const firstMessage: InterviewMessage = {
    role: 'model',
    content: response.text,
  };
  return {
    ...input,
    messages: [firstMessage],
  };
}

export async function postAnswer(state: InterviewState): Promise<InterviewState> {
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
      interviewType: state.interviewType,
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
    const response = await nextQuestionPrompt(state, {
      model: 'googleai/gemini-2.5-flash',
      tools: [browseUrl],
    });

    const nextMessage: InterviewMessage = {
      role: 'model',
      content: response.text,
    };

    return {
      ...state,
      messages: [...state.messages, nextMessage],
    };
  }
}
