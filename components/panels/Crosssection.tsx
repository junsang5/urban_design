'use client';
import { useEffect, useState } from 'react';

type CSData = {
  total_distance_m: number;
  profile: Array<{ d: number; z: number }>;
  markers: Array<{ name: string; distance_m: number; elev_m: number; kind: string }>;
  elev_min: number;
  elev_max: number;
};

export default function Crosssection() {
  const [data, setData] = useState<CSData | null>(null);
  useEffect(() => {
    fetch('/data/cross_section.json').then(r => r.json()).then(setData);
  }, []);
  if (!data) return <div className="text-[10px] text-[#8a807a]">loading terrain profile…</div>;

  // 뷰포트 — A3 포스터 하단에 맞춰 가로로 긴 비율
  const W = 1000;
  const H = 130;
  const PAD_L = 40;
  const PAD_R = 20;
  const PAD_T = 24;
  const PAD_B = 22;
  const iw = W - PAD_L - PAD_R;
  const ih = H - PAD_T - PAD_B;

  const zMax = Math.max(data.elev_max, 100);
  const zMin = 0;

  const x = (d: number) => PAD_L + (d / data.total_distance_m) * iw;
  const y = (z: number) => PAD_T + ih - ((z - zMin) / (zMax - zMin)) * ih;

  // path
  const pts = data.profile.map(p => `${x(p.d).toFixed(1)},${y(p.z).toFixed(1)}`);
  const line = `M ${pts.join(' L ')}`;
  const area = `${line} L ${x(data.total_distance_m).toFixed(1)},${y(zMin).toFixed(1)} L ${x(0).toFixed(1)},${y(zMin).toFixed(1)} Z`;

  // 고도 grid
  const zTicks = [0, 50, 100];

  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.28em] mb-1" style={{ color: '#dc5f50' }}>
        Terrain Cross-section · 개운산 → 안암 → 천장산
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" preserveAspectRatio="none">
        {/* grid */}
        {zTicks.map(z => (
          <g key={z}>
            <line x1={PAD_L} x2={W-PAD_R} y1={y(z)} y2={y(z)} stroke="#e4ddd2" strokeWidth="0.6" strokeDasharray="2 2" />
            <text x={PAD_L-6} y={y(z)+3} fontSize="9" fill="#8a807a" textAnchor="end" fontFamily="ui-monospace, monospace">{z}m</text>
          </g>
        ))}
        {/* area */}
        <path d={area} fill="#e6d6c2" opacity="0.5" />
        <path d={line} stroke="#7a6450" strokeWidth="1.2" fill="none" />
        {/* markers */}
        {data.markers.map((m, i) => {
          const mx = x(m.distance_m);
          const my = y(m.elev_m);
          const color = m.kind === 'peak' ? '#dc5f50' : m.kind === 'station' ? '#4a443e' : '#8a807a';
          return (
            <g key={i}>
              <line x1={mx} x2={mx} y1={my} y2={my - (m.kind==='peak'?20:12)} stroke={color} strokeWidth="0.8" />
              <circle cx={mx} cy={my} r={m.kind==='peak'?3:2} fill={color} />
              <text x={mx} y={my - (m.kind==='peak'?24:16)} fontSize={m.kind==='peak'?10:9} fill={color} textAnchor="middle" fontWeight={m.kind==='peak'?600:400}>
                {m.name}
              </text>
              <text x={mx} y={H - 8} fontSize="8" fill="#a89a8c" textAnchor="middle" fontFamily="ui-monospace, monospace">
                {m.elev_m.toFixed(0)}m
              </text>
            </g>
          );
        })}
        {/* distance scale */}
        <line x1={PAD_L} x2={W-PAD_R} y1={H-PAD_B+2} y2={H-PAD_B+2} stroke="#cabaa8" strokeWidth="0.6" />
        <text x={PAD_L} y={H-PAD_B+14} fontSize="9" fill="#8a807a" fontFamily="ui-monospace, monospace">0</text>
        <text x={W-PAD_R} y={H-PAD_B+14} fontSize="9" fill="#8a807a" textAnchor="end" fontFamily="ui-monospace, monospace">
          {(data.total_distance_m/1000).toFixed(2)}km
        </text>
      </svg>
    </div>
  );
}
