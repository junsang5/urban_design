'use client';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { MethodKey } from '@/components/MiniMap';

const MiniMap = dynamic(() => import('@/components/MiniMap'), { ssr: false });

export default function MiniPage() {
  const [method, setMethod] = useState<MethodKey>('m7');
  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    const m = u.get('method') as MethodKey | null;
    if (m && /^m[1-8]$/.test(m)) setMethod(m);
  }, []);
  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: '#f5f2ec' }}>
      <MiniMap method={method} />
    </div>
  );
}
