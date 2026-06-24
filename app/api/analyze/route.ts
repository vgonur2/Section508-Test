import { NextResponse } from 'next/server';
import { analyzeDocumentText } from '@/lib/analyzeDoc';

const SYSTEM_PROMPT =
  'You are a Section 508 and WCAG 2.1 Level AA accessibility compliance auditor. Analyze the provided document content and return ONLY valid JSON, no markdown, no explanation outside the JSON.';

function userPrompt(content: string) {
  return `Analyze this document for Section 508 / WCAG 2.1 Level AA compliance. Return a JSON object with exactly this shape:
{
  score: number (0-50),
  grade: string (e.g. 'C+', 'B-', 'A'),
  summary: string (2-3 sentence overview),
  strengths: string[] (what the document does well),
  issues: [
    {
      criterion: string (e.g. 'WCAG 1.1.1 Non-text Content'),
      severity: 'Critical' | 'Major' | 'Minor',
      finding: string,
      recommendation: string
    }
  ],
  prioritized_fixes: string[] (top 3-5 actionable fixes in order of importance)
}
Document content: ${content}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const text = body?.text;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Request body must include text.' }, { status: 400 });
    }

    const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();

    if (provider === 'groq') {
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) {
        return NextResponse.json({ error: 'GROQ_API_KEY is not configured.' }, { status: 500 });
      }

      const USER_PROMPT = userPrompt(text.slice(0, 12000));

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: USER_PROMPT },
          ],
          temperature: 0.2,
          max_tokens: 1500,
        }),
      });

      if (!response.ok) {
        const bodyText = await response.text();
        return NextResponse.json({ error: `Groq request failed: ${bodyText}` }, { status: 500 });
      }

      const data = await response.json();
      const textResp = data?.choices?.[0]?.message?.content;
      if (!textResp || typeof textResp !== 'string') {
        return NextResponse.json({ error: 'Groq returned unexpected response shape.' }, { status: 500 });
      }

      // Strip markdown fences if model adds them
      const clean = textResp.replace(/```json|```/g, '').trim();

      let result;
      try {
        result = JSON.parse(clean);
      } catch (err) {
        return NextResponse.json({ error: 'Failed to parse JSON from Groq response.' }, { status: 500 });
      }

      return NextResponse.json(result);
    }

    // fallback to existing analyzeDocumentText for non-groq providers
    const analysis = await analyzeDocumentText(text);
    return NextResponse.json(analysis);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
