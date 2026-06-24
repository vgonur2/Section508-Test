# Section 508 Accessibility Checker

A Next.js 14 App Router project for uploading PDF or DOCX documents, extracting text client-side, and analyzing accessibility compliance using OpenAI or Groq AI providers.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.local.example .env.local
   ```

3. Set `AI_PROVIDER=openai` or `AI_PROVIDER=groq` and provide the matching API key.

4. Run the development server:

   ```bash
   npm run dev
   ```

## Notes

- Client-side parsing uses `pdfjs-dist` for PDF and `mammoth` for DOCX.
- The API route at `/api/analyze` calls the configured AI provider and returns structured JSON.
- Results render in a responsive report view with score, strengths, issues, and prioritized fixes.
