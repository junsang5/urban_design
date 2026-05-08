'use client';
import { useEffect, useState } from 'react';

type Sangwon = {
  name: string;
  type: string;   // 발달상권/골목상권/관광특구
  dong: string;
  sales: number;
  pct20: number;    // 매출 중 20대 비중
  pctNight: number; // 야간 비중
  inCrater: boolean;
};

function useSangwon() {
  const [list, setList] = useState<Sangwon[]>([]);
  useEffect(() => {
    fetch('/data/sangwon_3d.geojson').then(r => r.json()).then(d => {
      const arr: Sangwon[] = d.features.map((f: any) => ({
        name: f.properties['상권_코드_명'],
        type: f.properties['상권_구분_코드_명'],
        dong: f.properties['행정동_코드_명'],
        sales: f.properties['총매출'] || 0,
        pct20: f.properties['비중_20대'] || 0,
        pctNight: f.properties['비중_야간'] || 0,
        inCrater: !!f.properties['고려대_800m'],
      }));
      // 20대 비중 내림차순 (크레이터 성격 상권이 상단)
      arr.sort((a, b) => b.pct20 - a.pct20);
      setList(arr);
    });
  }, []);
  return list;
}

export default function SangwonGrid() {
  const list = useSangwon();
  if (!list.length) return <div className="text-[10px] text-[#8a807a]">loading sangwon…</div>;

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <div className="text-[10px] uppercase tracking-[0.28em]" style={{ color: '#dc5f50' }}>
          50 Sangwon · Youth Dominance (20s Sales Share, %)
        </div>
        <div className="text-[9px] text-[#8a807a]">
          sorted by 20s share · red bar = inside 800m crater
        </div>
      </div>
      <div className="grid grid-cols-5 gap-x-2" style={{ rowGap: 3 }}>
        {list.map((s, i) => {
          const t = Math.min(s.pct20 / 40, 1);
          const pctColor = t > 0.7 ? '#c93f32' : t > 0.4 ? '#dc5f50' : t > 0.2 ? '#e6aa64' : '#b8ac9e';
          return (
            <div
              key={i}
              className="flex items-center gap-1.5 relative"
              style={{
                borderLeft: s.inCrater ? '2px solid #dc5f50' : '2px solid #e4ddd2',
                paddingLeft: 5,
                minHeight: 18,
              }}
            >
              {/* 왼: 큰 수치 */}
              <div className="flex-shrink-0 w-[32px]">
                <div className="num font-semibold leading-none" style={{ fontSize: 14, color: pctColor }}>
                  {s.pct20.toFixed(0)}
                  <span className="text-[8px] text-[#a89a8c] ml-[1px]">%</span>
                </div>
                <div className="text-[7px] text-[#8a807a] leading-none mt-[2px] num">
                  야간 {s.pctNight.toFixed(0)}%
                </div>
              </div>
              {/* 오: 이름·동 */}
              <div className="flex-1 min-w-0">
                <div className="text-[8.5px] font-medium text-[#2e2a26] truncate leading-tight">
                  {s.name}
                </div>
                <div className="text-[7px] text-[#8a807a] truncate leading-none mt-[1px]">
                  {s.dong} · {s.type.replace('상권','')}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
