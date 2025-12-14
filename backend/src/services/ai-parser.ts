import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { ParsedAdData, AIProvider } from '../types';
import { getSetting } from '../db/queries';

const EXTRACTION_PROMPT = `You are an advertisement data extractor. Given an email about an advertisement request, extract the following fields. If a field is not explicitly stated, make a reasonable inference based on context. If you cannot determine a value, use null.

For each field, also indicate your confidence level:
- "explicit": The value was directly stated in the email
- "inferred": The value was reasonably guessed from context
- "unknown": Could not determine (use null for value)

Fields to extract:
- title: A catchy, concise title for the advertisement campaign
- description: The main ad copy/content or campaign description
- image_url: Any image URL mentioned (or null)
- client_name: Company or person name requesting the ad
- client_email: Contact email address
- start_date: When the ad should start (ISO 8601 format: YYYY-MM-DD)
- end_date: When the ad should end (ISO 8601 format: YYYY-MM-DD)
- budget: Budget amount as a number (extract numeric value, assume USD)
- target_audience: Description of who the ad targets
- placement_zone: Where to show the ad (e.g., homepage, sidebar, newsletter)

Important guidelines:
- For dates like "next week", "Q1 2025", "starting Monday", convert to actual ISO dates based on today's date
- For budget, extract just the number (e.g., "$5,000" becomes 5000)
- If a campaign name or product name is mentioned, use it as the title
- Infer target audience from the product/service being advertised if not stated
- Be creative but reasonable with inferences

Respond with valid JSON only in this exact format:
{
  "title": "string or null",
  "description": "string or null",
  "image_url": "string or null",
  "client_name": "string or null",
  "client_email": "string or null",
  "start_date": "YYYY-MM-DD or null",
  "end_date": "YYYY-MM-DD or null",
  "budget": number or null,
  "target_audience": "string or null",
  "placement_zone": "string or null",
  "confidence": {
    "title": "explicit|inferred|unknown",
    "description": "explicit|inferred|unknown",
    "image_url": "explicit|inferred|unknown",
    "client_name": "explicit|inferred|unknown",
    "client_email": "explicit|inferred|unknown",
    "start_date": "explicit|inferred|unknown",
    "end_date": "explicit|inferred|unknown",
    "budget": "explicit|inferred|unknown",
    "target_audience": "explicit|inferred|unknown",
    "placement_zone": "explicit|inferred|unknown"
  }
}`;

export async function parseEmailWithAI(
  emailContent: string,
  provider?: AIProvider
): Promise<ParsedAdData> {
  const activeProvider = provider || (getSetting('preferred_ai_provider') as AIProvider) || 'openai';

  const fullPrompt = `${EXTRACTION_PROMPT}

Today's date is: ${new Date().toISOString().split('T')[0]}

Email content:
---
${emailContent}
---

Respond with valid JSON only:`;

  if (activeProvider === 'claude') {
    return parseWithClaude(fullPrompt);
  } else {
    return parseWithOpenAI(fullPrompt);
  }
}

async function parseWithOpenAI(prompt: string): Promise<ParsedAdData> {
  const apiKey = getSetting('openai_api_key');
  if (!apiKey) {
    throw new Error('OpenAI API key not configured. Please set it in Settings.');
  }

  const openai = new OpenAI({ apiKey });

  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'You are a precise data extraction assistant. Always respond with valid JSON only.'
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' }
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from OpenAI');
  }

  return JSON.parse(content) as ParsedAdData;
}

async function parseWithClaude(prompt: string): Promise<ParsedAdData> {
  const apiKey = getSetting('claude_api_key');
  if (!apiKey) {
    throw new Error('Claude API key not configured. Please set it in Settings.');
  }

  const anthropic = new Anthropic({ apiKey });

  const response = await anthropic.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  });

  const content = response.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  // Extract JSON from response (Claude might add extra text)
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse JSON from Claude response');
  }

  return JSON.parse(jsonMatch[0]) as ParsedAdData;
}
