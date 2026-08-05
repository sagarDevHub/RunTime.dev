import { generateText } from 'ai';
import { groq } from '@ai-sdk/groq';

export async function POST() {
  const response = await generateText({
    model: groq('llama-3.3-70b-versatile'),
    prompt: `Write a vegetarian lasagna recipe for 4 people`,
  });

  return Response.json({ response });
}
