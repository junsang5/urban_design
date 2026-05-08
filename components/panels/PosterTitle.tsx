'use client';

export default function PosterTitle() {
  return (
    <div className="flex gap-8 items-start">
      {/* 좌: 타이틀 */}
      <div className="flex-1">
        <div className="text-[10px] uppercase tracking-[0.32em] mb-2" style={{ color: '#dc5f50' }}>
          Seoul · Anam 1 km Radius · 도시계획 및 설계 · 중간과제
        </div>
        <h1 className="text-[44px] leading-[0.95] font-semibold tracking-tight text-[#2e2a26]">
          Korea University <span style={{ color: '#dc5f50' }}>Crater</span>
        </h1>
        <div className="text-[15px] leading-[1.2] mt-1.5 text-[#4a443e] max-w-xl">
          고려대 800m 반경이 만드는 상권·인구·유동의 급격한 단절
          <span className="text-[#a89a8c]"> · The Hidden Gradient of a 200-metre Transition</span>
        </div>
      </div>

      {/* 우: 핵심 통계 */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-0">
        <Stat label="800m 내 상주 20대" value="41.0%" sub="상권 8곳 평균" />
        <Stat label="800m 외 상주 20대" value="18.0%" sub="상권 42곳 평균" />
        <Stat label="경계 격차" value="+23.1%p" sub="= Korea U Crater" accent />
        <Stat label="분석 건물" value="14,033" sub="VWorld 건물통합" />
        <Stat label="상권 포인트" value="50" sub="서울시 상권분석" />
        <Stat label="상권 매출 합계" value="1.24조" sub="2025Q4 · 분기 기준" />
        <Stat label="경계 탐지 알고리즘" value="8종" sub="IDW · SKATER · NCut ..." />
        <Stat label="공공 데이터셋" value="7종" sub="서울열린·VWorld·OSM ..." />
      </div>
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="py-0.5">
      <div className="text-[8px] uppercase tracking-[0.22em] mb-0.5" style={{ color: '#8a807a' }}>{label}</div>
      <div className="num text-[20px] leading-none font-semibold" style={{ color: accent ? '#dc5f50' : '#2e2a26' }}>{value}</div>
      {sub && <div className="text-[9px] mt-0.5 leading-tight text-[#6b635b]">{sub}</div>}
    </div>
  );
}
