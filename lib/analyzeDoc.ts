export type AnalysisIssue = {
  criterion: string;
  severity: 'Critical' | 'Major' | 'Minor';
  finding: string;
  recommendation: string;
};

export type AnalysisResult = {
  score: number;
  grade: string;
  summary: string;
  strengths: string[];
  issues: AnalysisIssue[];
  prioritized_fixes: string[];
};

const systemPrompt = 'You are a Section 508 and WCAG 2.1 Level AA accessibility compliance auditor. Analyze the provided document content and return ONLY valid JSON, no markdown, no explanation outside the JSON.';
const userPromptTemplate = (content: string) => `Analyze this document for Section 508 / WCAG 2.1 Level AA compliance. Return a JSON object with exactly this shape:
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

function extractJsonCandidate(raw: string) {
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    raw = fenceMatch[1];
  }
  const firstBrace = raw.indexOf('{');
  const lastBrace = raw.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    return raw.slice(firstBrace, lastBrace + 1);
  }
  return raw;
}

function parseJson<T>(raw: string): T {
  const candidate = extractJsonCandidate(raw).trim();
  return JSON.parse(candidate);
}

async function callOpenAI(text: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured.');
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      temperature: 0,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPromptTemplate(text) },
      ],
      max_tokens: 1200,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`OpenAI request failed: ${message}`);
  }

  const json = await response.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('OpenAI returned an unexpected response.');
  }

  return parseJson<AnalysisResult>(content);
}

async function callGroq(text: string) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured.');
  }

  // Allow configuring the Groq base URL in case your account uses a custom
  // or region-specific endpoint. Default to the public API host.
  const groqBase = (process.env.GROQ_API_URL || 'https://api.groq.com').replace(/\/$/, '');
  const url = `${groqBase}/v1/llm/predict`;

  console.log('Groq request URL:', url);

  const payload = JSON.stringify({
    model: 'llama-3.3-70b-versatile',
    input: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPromptTemplate(text) },
    ],
    max_output_tokens: 1200,
    temperature: 0,
  });

  async function doPost(postUrl: string) {
    console.log('POST', postUrl);
    const res = await fetch(postUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: payload,
    });
    const text = await res.text();
    return { res, text };
  }

  // Try the default path first, then fallback to a model-specific predict path
  const tryUrls = [url, `${groqBase}/v1/models/llama-3.3-70b-versatile/predict`];
  let finalText: string | null = null;
  let lastStatus = 0;

  for (const tryUrl of tryUrls) {
    try {
      const { res, text } = await doPost(tryUrl);
      lastStatus = res.status;
      if (res.ok) {
        finalText = text;
        break;
      }

      // If server returned an error that indicates unknown URL, continue to fallback
      if (text && text.includes('Unknown request URL')) {
        console.warn('Groq endpoint reported unknown URL for', tryUrl);
        continue;
      }

      // For other errors, throw with response body
      throw new Error(`Groq request failed: ${text}`);
    } catch (err) {
      // If fetch failed completely, keep trying the next URL
      console.error('Groq request error for', tryUrl, err instanceof Error ? err.message : err);
      continue;
    }
  }

  if (!finalText) {
    throw new Error(
      `Groq request failed (last status ${lastStatus}). Ensure your GROQ_API_URL is correct (set GROQ_API_URL in .env.local if needed) and that your API key has access. See https://console.groq.com/docs/ for your account's correct endpoint.`
    );
  }

  // Try to parse JSON from returned text
  const json = (() => {
    try {
      return JSON.parse(finalText as string);
    } catch (_) {
      // Some Groq responses wrap output differently; try to access .output[0].content
      try {
        const parsed = JSON.parse(finalText as string);
        return parsed;
      } catch (e) {
        throw new Error('Groq returned an unexpected response: ' + finalText);
      }
    }
  })();

  const output = json?.output?.[0] || json?.output;
  const content = typeof output === 'string' ? output : output?.content || finalText;
  if (!content) {
    throw new Error('Groq returned an unexpected response.');
  }

  return parseJson<AnalysisResult>(content);
}

export async function analyzeDocumentText(text: string): Promise<AnalysisResult> {
  const provider = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  if (provider === 'groq') {
    return callGroq(text);
  }
  return callOpenAI(text);
}
