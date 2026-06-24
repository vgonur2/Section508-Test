export async function parseFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf') || file.type === 'application/pdf') {
    return parsePdf(file);
  }
  if (name.endsWith('.docx') || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return parseDocx(file);
  }
  throw new Error('Unsupported file type. Please upload a PDF or DOCX document.');
}

async function parsePdf(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf');
  // Ensure the worker URL matches the installed pdfjs version to avoid
  // "API version does not match Worker version" errors.
  const pdfjsAny: any = pdfjs;
  const version = pdfjsAny.version || '3.9.179';
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.js`;
  const arrayBuffer = await file.arrayBuffer();
  const document = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  let text = '';

  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item: any) => ('str' in item ? item.str : ''))
      .join(' ')
      .trim();

    if (pageText) {
      text += `${pageText}\n\n`;
    }
  }

  return text.trim().slice(0, 12000);
}

async function parseDocx(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value.trim().slice(0, 12000);
}
