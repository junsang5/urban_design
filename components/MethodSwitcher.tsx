'use client';
import clsx from 'clsx';

export type MethodKey = 'none' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8';

const METHODS: { key: MethodKey; label: string; desc: string }[] = [
  { key: 'none', label: '기본',       desc: '지형·건물·상권 포인트만' },
  { key: 'm1',   label: 'M1 Gradient', desc: '격자 IDW + gradient magnitude (13 feature)' },
  { key: 'm2',   label: 'M2 SKATER',   desc: '공간제약 계층적 클러스터 (13 feature)' },
  { key: 'm3',   label: 'M3 Level Set', desc: '20대 상주 등치선' },
  { key: 'm4',   label: 'M4 p<0.1',    desc: '통계 검증된 물리 barrier' },
  { key: 'm5',   label: 'M5 Multi',    desc: '3 스케일 공통 edge' },
  { key: 'm6',   label: 'M6 NCut',     desc: 'Spectral graph 분할' },
  { key: 'm7',   label: 'M7 All data',  desc: '113 feature 종합 · PCA+SKATER' },
  { key: 'm8',   label: 'M8 Snap',      desc: '데이터 gradient가 실제 물리 feature(도로·능선)와 일치하는 구간' },
];

export default function MethodSwitcher({ value, onChange }: {
  value: MethodKey;
  onChange: (v: MethodKey) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-400 mb-1">
        Boundary detection method
      </div>
      <div className="flex flex-wrap gap-1">
        {METHODS.map((m) => (
          <button
            key={m.key}
            onClick={() => onChange(m.key)}
            title={m.desc}
            className={clsx(
              'px-2.5 py-1 rounded text-[10px] font-mono tracking-tight transition-all',
              value === m.key
                ? 'bg-amber-500 text-ink-900 font-semibold'
                : 'bg-ink-700/80 text-ink-300 hover:bg-ink-600 hover:text-white',
            )}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="text-[10px] text-ink-400 mt-1.5 leading-tight">
        {METHODS.find((m) => m.key === value)?.desc}
      </div>
    </div>
  );
}
