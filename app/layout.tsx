import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Korea University Crater — 안암 1km 매핑',
  description: '도시계획 및 설계 · 중간고사 과제 · 2026',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased" style={{ background: '#f5f2ec', color: '#2e2a26' }}>{children}</body>
    </html>
  );
}
