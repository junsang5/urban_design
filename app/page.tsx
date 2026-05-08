'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import InfoPanel from '@/components/InfoPanel';
import MethodSwitcher, { MethodKey } from '@/components/MethodSwitcher';

const Map = dynamic(() => import('@/components/Map'), { ssr: false });

export default function Home() {
  const [method, setMethod] = useState<MethodKey>('none');
  const [barebones, setBarebones] = useState(false);
  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const m = u.get('method') as MethodKey | null;
    if (m && /^(none|m[1-8])$/.test(m)) setMethod(m);
    if (u.get('bare') === '1') setBarebones(true);
  }, []);
  return (
    <main className="fixed inset-0 overflow-hidden" style={{ background: '#f5f2ec' }}>
      <Map method={method} />
      {!barebones && (
        <>
          <InfoPanel>
            <MethodSwitcher value={method} onChange={setMethod} />
          </InfoPanel>
          <div className="absolute bottom-4 right-5 text-[10px] font-mono tracking-wider pointer-events-none" style={{ color: '#8a807a' }}>
            오준상 · 도시계획 및 설계 · 2026.04
          </div>
        </>
      )}
    </main>
  );
}
