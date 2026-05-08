'use client';
import PosterTitle from '@/components/panels/PosterTitle';
import SangwonGrid from '@/components/panels/SangwonGrid';
import MethodGrid from '@/components/panels/MethodGrid';
import Crosssection from '@/components/panels/Crosssection';

// A3 세로 = 297 × 420mm (모든 치수는 실제 mm — 인쇄 시 1:1)

export default function PosterPage() {
  return (
    <div className="poster-page min-h-screen">
      {/* Print 버튼 */}
      <div className="print-hide fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => window.print()}
          className="px-3 py-2 rounded text-[11px] font-mono tracking-wider shadow-md"
          style={{ background: '#2e2a26', color: '#f5f2ec' }}
        >
          Print / Save as PDF (A3)
        </button>
      </div>
      <div
        className="poster-sheet relative mx-auto shadow-2xl overflow-hidden"
        style={{
          width: '297mm',
          height: '420mm',
          background: '#f5f2ec',
          color: '#2e2a26',
          fontFamily: "'Wanted Sans', 'Pretendard', ui-sans-serif, system-ui, sans-serif",
        }}
      >
        {/* 1. 타이틀 · 통계 (0–55mm) */}
        <section style={{ position: 'absolute', top: '18mm', left: '18mm', right: '18mm' }}>
          <PosterTitle />
          <div style={{ height: 1, background: '#2e2a26', marginTop: '4mm', opacity: 0.85 }} />
        </section>

        {/* 2. Hero Map (60–215mm) — 정적 이미지 */}
        <section style={{
          position: 'absolute',
          top: '60mm',
          left: 0,
          right: 0,
          height: '155mm',
          overflow: 'hidden',
          background: '#f5f2ec',
        }}>
          <img
            src="/hero.png"
            alt="Anam 3D axonometric map"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </section>

        {/* 3. 상권 grid (220–308mm, 10 rows ~7mm each) */}
        <section style={{
          position: 'absolute',
          top: '220mm', left: '18mm', right: '18mm',
        }}>
          <div style={{ height: 1, background: '#d6cfc3', marginBottom: '3mm' }} />
          <SangwonGrid />
        </section>

        {/* 4. Method grid (310–365mm, 4:3 aspect) */}
        <section style={{
          position: 'absolute',
          top: '310mm', left: '18mm', right: '18mm',
        }}>
          <div style={{ height: 1, background: '#d6cfc3', marginBottom: '3mm' }} />
          <MethodGrid />
        </section>

        {/* 5. Crosssection (372–410mm) */}
        <section style={{
          position: 'absolute',
          top: '372mm', left: '18mm', right: '18mm',
        }}>
          <div style={{ height: 1, background: '#d6cfc3', marginBottom: '3mm' }} />
          <Crosssection />
        </section>

      </div>
    </div>
  );
}

function LegendItem({ color, label, kind }: { color: string; label: string; kind: 'line'|'dot'|'blob'|'wall' }) {
  return (
    <div className="flex items-center gap-1.5 text-[9px]" style={{ color: '#4a443e' }}>
      {kind === 'line' && <span className="inline-block w-3 h-[2px]" style={{ background: color }} />}
      {kind === 'dot'  && <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: color }} />}
      {kind === 'blob' && <span className="inline-block w-3 h-3 rounded-full" style={{ background: color, opacity: 0.35 }} />}
      {kind === 'wall' && <span className="inline-block" style={{ width: 4, height: 10, background: color, opacity: 0.55 }} />}
      <span>{label}</span>
    </div>
  );
}
