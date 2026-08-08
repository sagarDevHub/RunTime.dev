import { generateText, type LanguageModel } from 'ai';
import { inngest } from './client';
import { groq } from '@ai-sdk/groq';
import { firecrawl } from '@/lib/firecrawl';

const URL_REGEX = /https?:\/\/[^\s<]+/g;

export const demoGenerate = inngest.createFunction(
  { id: 'demo-generate' },
  { event: 'demo/generate' },
  async ({ event, step }) => {
    const { prompt } = event.data as { prompt: string };

    const urls = (await step.run('extract-urls', async () => {
      return prompt.match(URL_REGEX) ?? [];
    })) as string[];

    const scrapedContent = await step.run('scrape-urls', async () => {
      if (urls.length === 0) return '';

      const results = await Promise.all(
        urls.map(async url => {
          try {
            const result = await firecrawl.scrapeUrl(url, {
              formats: ['markdown'],
            });

            const markdown =
              'markdown' in result && typeof result.markdown === 'string'
                ? result.markdown
                : 'data' in result &&
                    result.data &&
                    typeof (result.data as { markdown?: string }).markdown === 'string'
                  ? (result.data as { markdown: string }).markdown
                  : '';

            return markdown;
          } catch (err) {
            console.error(`Failed to scrape ${url}:`, err);
            return '';
          }
        })
      );

      return results.filter(Boolean).join('\n\n');
    });

    const finalPrompt = scrapedContent
      ? `Context:\n${scrapedContent}\n\nQuestion: ${prompt}`
      : prompt;

    return await step.run('generate-text', async () => {
      const response = await generateText({
        model: groq('llama-3.3-70b-versatile') as unknown as LanguageModel,
        prompt: finalPrompt,
        experimental_telemetry: {
          isEnabled: true,
          recordInputs: true,
          recordOutputs: true,
        },
      });

      return response;
    });
  }
);

export const demoError = inngest.createFunction(
  {
    id: 'demo-error',
  },
  { event: 'demo/error' },
  async ({ step }) => {
    await step.run('fail', async () => {
      throw new Error('Inngest error: Background job failed!');
    });
  }
);
