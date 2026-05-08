export default function InfoPanel({ children }: { children?: React.ReactNode }) {
  return (
    <div className="absolute top-0 left-0 z-10 w-[380px] max-w-[90vw] p-7" style={{ color: '#2e2a26' }}>
      <div className="space-y-5">
        <div>
          <div className="text-[10px] uppercase tracking-[0.28em] mb-1.5" style={{ color: '#dc5f50' }}>
            Seoul · Anam 1 km Radius
          </div>
          <h1 className="text-[28px] leading-[1.08] font-semibold tracking-tight">
            Korea University
            <br />
            <span style={{ color: '#dc5f50' }}>Crater</span>
          </h1>
          <div className="hairline my-4" />
          <p className="text-xs leading-relaxed" style={{ color: '#6b635b' }}>
            캠퍼스 800m 분화구의 내부는 20대 상주비중 41%,
            바깥은 18%. 거리 단 200m 차이가 사람과 매출을 완전히 다르게 만든다.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <Stat label="800M 내 상주 20대" value="41.0%" sub="전국 평균의 약 2.7배" />
          <Stat label="800M 외 상주 20대" value="18.0%" />
          <Stat label="경계 차이" value="+23.1%p" sub="= Korea U Crater" accent />
          <Stat label="건물 분석" value="14,033동" sub="평균 3.4층 · 최대 25층" />
        </div>

        <div className="hairline" />

        {children && <><div>{children}</div><div className="hairline" /></>}

        <Legend />

        <div className="text-[10px] font-mono tracking-wider" style={{ color: '#8a807a' }}>
          서울 상권분석(48), 건물통합(VWorld), 서울교통공사 승하차,<br />
          공공데이터포털 건축물대장·실거래가, OpenTopoData, OSM · 2026
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-[0.22em] mb-1" style={{ color: '#8a807a' }}>{label}</div>
      <div className="num text-2xl font-semibold" style={{ color: accent ? '#dc5f50' : '#2e2a26' }}>{value}</div>
      {sub && <div className="text-[10px] mt-0.5 leading-snug" style={{ color: '#6b635b' }}>{sub}</div>}
    </div>
  );
}

function Legend() {
  return (
    <div className="space-y-2 text-[11px]" style={{ color: '#4a443e' }}>
      <div className="flex items-center gap-2.5">
        <span className="inline-block w-3 h-[2px]" style={{ background: '#dc5f50' }} />
        <span>주요 간선도로 (barrier)</span>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="inline-block w-3 h-[2px]" style={{ background: '#78aac8' }} />
        <span>정릉천</span>
      </div>
      <div className="flex items-center gap-2.5">
        <span className="inline-block w-3 h-[2px] border-t border-dashed" style={{ borderColor: '#8c8078' }} />
        <span>지하철 1·4·6호선·우이신설선</span>
      </div>
      <div className="flex items-center gap-2.5">
        <div className="flex gap-1">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: '#fff2c4' }} />
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: '#e6aa64' }} />
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: '#c93f32' }} />
        </div>
        <span>상권 50개 (크기=매출, 색=20대 비중)</span>
      </div>
    </div>
  );
}
