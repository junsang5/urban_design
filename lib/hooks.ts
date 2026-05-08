'use client';
import { useEffect, useState } from 'react';

export function useGeoJSON(url: string | null | undefined) {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    if (!url) { setData(null); return; }
    fetch(url).then(r => r.json()).then(setData).catch(console.error);
  }, [url]);
  return data;
}
