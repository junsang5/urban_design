'use client';
import { useEffect, useState } from 'react';

type MethodKey = 'm1'|'m2'|'m3'|'m6'|'m7';

const METHODS: Array<{ key: MethodKey; label: string; desc: string }> = [
  { key: 'm1', label: 'Gradient IDW',    desc: '13 feature · edge magnitude' },
  { key: 'm2', label: 'SKATER',          desc: '공간제약 클러스터 · 13 feature' },
  { key: 'm3', label: 'Level Set',       desc: '20대 상주 등치선' },
  { key: 'm6', label: 'N-Cut',           desc: 'Spectral graph 분할' },
  { key: 'm7', label: 'Comprehensive',   desc: '113 feature · PCA+SKATER' },
];

// 각 iframe 을 순차적으로 mount — WebGL context 경합 방지
function useStaggeredMount(total: number, delayMs = 1500) {
  const [mounted, setMounted] = useState(0);
  useEffect(() => {
    if (mounted >= total) return;
    const t = setTimeout(() => setMounted(m => m + 1), delayMs);
    return () => clearTimeout(t);
  }, [mounted, total, delayMs]);
  return mounted;
}

export default function MethodGrid() {
  const mounted = useStaggeredMount(METHODS.length);
  return (
    <div>
      <div className="mb-2">
        <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: '#dc5f50' }}>
          Boundary Detection · 5 Methods
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {METHODS.map((m, i) => (
          <div key={m.key} className="flex flex-col">
            <div
              className="relative w-full overflow-hidden rounded-sm"
              style={{ background: '#f5f2ec', border: '1px solid #e4ddd2', aspectRatio: '4 / 3' }}
            >
              {i < mounted && (
                <iframe
                  src={`/mini?method=${m.key}`}
                  className="absolute inset-0 w-full h-full"
                  style={{ border: 'none', background: '#f5f2ec' }}
                  title={`Method ${m.key}`}
                  scrolling="no"
                />
              )}
              <div
                className="absolute top-1 left-1.5 text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded-sm pointer-events-none"
                style={{ background: 'rgba(245,242,236,0.9)', color: '#dc5f50' }}
              >
                {m.key.toUpperCase()}
              </div>
            </div>
            <div className="mt-1 text-[10px] font-semibold text-[#2e2a26] leading-tight">{m.label}</div>
            <div className="text-[9px] text-[#6b635b] leading-snug">{m.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
