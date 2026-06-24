import { useRef, useState } from 'react';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
}

export function UploadZone({ onFileSelected, disabled = false }: UploadZoneProps) {
  const [highlighted, setHighlighted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    onFileSelected(files[0]);
  }

  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 shadow-soft">
      <div
        className={`group flex min-h-[320px] flex-col items-center justify-center gap-6 rounded-3xl border-2 transition-all duration-200 ${
          highlighted ? 'border-brand-500/80 bg-brand-50' : 'border-transparent bg-slate-50'
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setHighlighted(true);
        }}
        onDragLeave={() => setHighlighted(false)}
        onDrop={(event) => {
          event.preventDefault();
          setHighlighted(false);
          handleFiles(event.dataTransfer.files);
        }}
      >
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-100 text-brand-700">
          <span className="text-4xl">📄</span>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-slate-950">Upload your document</h2>
          <p className="mt-3 text-slate-600">Drag & drop a PDF or DOCX file, or browse from your computer.</p>
        </div>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Choose file
          </button>
          <p className="text-sm text-slate-500">Only PDF and DOCX supported. Max 12,000 characters analyzed.</p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
        disabled={disabled}
      />
    </div>
  );
}
