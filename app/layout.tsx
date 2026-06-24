import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Section 508 Accessibility Checker',
  description: 'Upload documents and get structured Section 508 / WCAG 2.1 Level AA compliance analysis.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
