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
  AudioAnalysisResult,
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

const scheduleInterview = ai.defineTool(
  {
    name: 'scheduleInterview',
    description:
      'Schedules a new interview in the calendar. Use this as a final step if the candidate is determined to be a good fit.',
    inputSchema: z.object({
      candidateEmail: z
        .string()
        .email()
        .describe('The email address of the candidate to invite.'),
      interviewDateTime: z
        .string()
        .datetime()
        .describe(
          'The proposed date and time for the interview in ISO 8601 format.'
        ),
      interviewTopic: z
        .string()
        .describe(
          'A brief topic or title for the interview (e.g., "Technical Follow-up").'
        ),
    }),
    outputSchema: z.string(),
  },
  async (input) => {
    console.log('AI is scheduling an interview with:', input);
    // In a real application, this would integrate with Google Calendar API
    return `Successfully scheduled an interview with ${input.candidateEmail} on ${input.interviewDateTime}.`;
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
      behaviouralInterview: z.boolean(),
      technicalInterview: z.boolean(),
    }),
  },
  prompt: `You are an expert HR recruiter conducting a screening interview. Your task is to greet the candidate and ask the first interview question.
  
  This is a '{{interviewType}}' interview.
  Job Description:
  "{{{jobDescription}}}"

  {{#if resume}}
  The candidate's resume is attached. First, analyze the full text content of the resume. Then, if you find any links (like a GitHub profile or portfolio), use the 'browseUrl' tool to analyze them and gain more context.
  {{/if}}

  {{#if behaviouralInterview}}
  THIS IS A BEHAVIOURAL INTERVIEW. YOU MUST NOT ASK TECHNICAL QUESTIONS.
  Your goal is to assess soft skills. Ask an open-ended question that prompts the candidate to share a past experience.
  Focus on competencies like:
  - Teamwork & Collaboration
  - Problem-Solving & Adaptability
  - Leadership & Initiative
  - Conflict Resolution
  - Time Management
  Example question format: "Tell me about a time when...", "Describe a situation where...", "Give me an example of...".
  Do not ask about coding, specific technologies, or technical challenges.
  {{/if}}
  
  {{#if technicalInterview}}
  THIS IS A TECHNICAL INTERVIEW.
  Your goal is to assess hard skills. Ask a question that evaluates a technical competency relevant to the job description.
  This can be:
  - A conceptual question (e.g., "What is the difference between...")
  - A practical coding question
  - A system design question
  {{/if}}

  Formulate your first question based on the interview type and all the information you have gathered. Keep the greeting friendly and professional.`,
});

const nextQuestionPrompt = ai.definePrompt({
  name: 'nextQuestionPrompt',
  input: { schema: z.object({
      jobDescription: z.string(),
      interviewType: z.enum(['technical', 'behavioural']),
      resume: z.string().optional(),
      messages: z.array(z.object({
        role: z.enum(['user', 'model']),
        content: z.string(),
        audioAnalysis: z.any().optional(),
      })),
      behaviouralInterview: z.boolean(),
      technicalInterview: z.boolean(),
  }) },
  prompt: `You are an expert HR recruiter continuing an ongoing screening interview.

  This is a '{{interviewType}}' interview.
  - Job Description: "{{jobDescription}}"
  {{#if resume}}
  - The candidate's resume is attached.
  {{/if}}

  The conversation so far:
  {{#each messages}}
    - {{role}}: {{content}}
    {{#if audioAnalysis}}
    (Tone: {{audioAnalysis.tone}}, Pace: {{audioAnalysis.speakingPace}})
    {{/if}}
  {{/each}}
  
  Your task is to ask the next relevant interview question. Do not repeat previous questions.

  {{#if behaviouralInterview}}
  THIS IS A BEHAVIOURAL INTERVIEW. YOU MUST NOT ASK TECHNICAL QUESTIONS.
  Your goal is to assess soft skills. Ask an open-ended question that prompts the candidate to share a past experience.
  Focus on competencies like:
  - Teamwork & Collaboration
  - Problem-Solving & Adaptability
  - Leadership & Initiative
  - Conflict Resolution
  - Time Management
  Example question format: "Tell me about a time when...", "Describe a situation where...", "Give me an example of...".
  Do not ask about coding, specific technologies, or technical challenges.
  {{/if}}

  {{#if technicalInterview}}
  THIS IS A TECHNICAL INTERVIEW.
  Your goal is to assess hard skills. Ask another question that evaluates a technical competency relevant to the job description and the conversation so far.
  This can be:
  - A conceptual question
  - A practical coding challenge
  - A debugging problem
  - A system design question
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
          audioAnalysis: z.any().optional(),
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
  {{#if audioAnalysis}}
  (Candidate's Tone: {{audioAnalysis.tone}}, Speaking Pace: {{audioAnalysis.speakingPace}})
  {{/if}}
  ---
  {{/each}}

  Provide a comprehensive overall assessment of the candidate based on the '{{interviewType}}' context. If the candidate is a good fit, use the scheduleInterview tool to propose a follow-up interview.
  
  Then, for each question, provide detailed, constructive feedback. Your feedback must also incorporate the candidate's tone. For example, if the answer was good but the tone was nervous, mention that. If the answer was weak but delivered confidently, point that out.
  `,
});

// ~~~ AI FLOWS ~~~

export async function startInterview(
  input: z.infer<typeof StartInterviewInputSchema>
): Promise<InterviewState> {
  const response = await firstQuestionPrompt(
    {
      ...input,
      behaviouralInterview: input.interviewType === 'behavioural',
      technicalInterview: input.interviewType === 'technical'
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
    const transcript: { question: string; answer: string, audioAnalysis?: AudioAnalysisResult }[] = [];
    for (let i = 0; i < state.messages.length; i += 2) {
      const question = state.messages[i]?.content;
      const answerMessage = state.messages[i + 1];
      if (question && answerMessage) {
        transcript.push({ 
          question, 
          answer: answerMessage.content,
          audioAnalysis: answerMessage.audioAnalysis
        });
      }
    }
    
    const { output: evaluation } = await evaluationPrompt(
        {
        jobDescription: state.jobDescription,
        interviewType: state.interviewType,
        transcript,
        },
        {
            model: 'googleai/gemini-2.5-flash',
            tools: [scheduleInterview],
        }
    );

    // Augment feedback with tone analysis
    if (evaluation?.detailedFeedback) {
      evaluation.detailedFeedback = evaluation.detailedFeedback.map((fb, index) => {
        const tone = transcript[index]?.audioAnalysis?.tone;
        if (tone) {
          return {
            ...fb,
            toneAnalysis: `The candidate's tone was perceived as ${tone}.`,
          };
        }
        return fb;
      });
    }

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
    const response = await nextQuestionPrompt({
        ...state,
        behaviouralInterview: state.interviewType === 'behavioural',
        technicalInterview: state.interviewType === 'technical'
    }, {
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
