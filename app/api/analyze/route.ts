import { NextResponse } from 'next/server';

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

    if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY is not configured.');

    const USER_PROMPT = userPrompt(text.slice(0, 12000));

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: USER_PROMPT }
        ],
        temperature: 0.2,
        max_tokens: 1500
      })
    });

    const data = await response.json();
    const text_content = data.choices[0].message.content;

    // Strip markdown fences if model adds them
    const clean = text_content.replace(/```json|```/g, "").trim();
    const result = JSON.parse(clean);

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
