'use server';
/**
 * @fileOverview An AI flow for analyzing audio responses.
 *
 * This flow takes audio data, transcribes it, and analyzes the speaker's tone and sentiment.
 */
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { media, Part } from 'genkit';

const AudioAnalysisInputSchema = z.object({
  audio: z.string().describe("A base64 encoded audio string, including the data URI prefix."),
});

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

const audioAnalysisPrompt = ai.definePrompt({
  name: 'audioAnalysisPrompt',
  input: { schema: z.object({ audio: media() }) },
  output: { schema: AudioAnalysisResultSchema },
  prompt: `You are an expert voice analyst. Your task is to analyze the provided audio clip from a job interview.
  
  Instructions:
  1.  Transcribe the user's speech into text.
  2.  Analyze the speaker's tone. Determine if they sound confident, nervous, anxious, enthusiastic, calm, or neutral. Choose the single most fitting tone.
  3.  Analyze the speaker's pace. Determine if it is slow, normal, or fast.
  4.  Provide the output in the specified JSON format.
  
  Audio for analysis: {{{audio}}}
  `,
});

export async function analyzeAudioResponse(
  input: z.infer<typeof AudioAnalysisInputSchema>
): Promise<AudioAnalysisResult> {
    const response = await audioAnalysisPrompt(
      { audio: { url: input.audio } },
    );
    return response.output!;
}
