'use client';
import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap } from 'maplibre-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import 'maplibre-gl/dist/maplibre-gl.css';

import { ANAM, MAP_STYLE } from '@/lib/config';
import { useGeoJSON } from '@/lib/hooks';
import {
  terrainLayer, buildingsLayer, zonesLayer, greenLayer,
  roadsMajorLayer, roadsAllLayer, waterLayer,
  sangwonLayer,
  method1HeatmapLayer, method1EdgesLayer,
  method2RegionsLayer, method2BoundariesLayer,
  method3LevelsetLayer,
  method4ValidatedLayer,
  method5PersistentLayer,
  method6CellsLayer, method6BoundariesLayer,
  method7RegionsLayer, method7BoundariesLayer,
  method8SnappedLayer,
  naturalRidgesLayer, naturalWaterLayer,
} from '@/lib/layers';

export type MethodKey = 'none' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8';

type Props = {
  method: MethodKey;
  camera?: { lat?: number; lon?: number; zoom?: number; pitch?: number; bearing?: number };
  className?: string;
  interactive?: boolean;
};

const DEFAULT_CAMERA = {
  lat: ANAM.lat + 0.003,
  lon: ANAM.lon + 0.002,
  zoom: 13.4,
  pitch: 25,
  bearing: -12,
};

export default function MiniMap({ method, camera, className, interactive = false }: Props) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const [ready, setReady] = useState(false);

  // 공통 기본 레이어 (가벼운 구성)
  const terrain = useGeoJSON('/data/terrain_cells.geojson');
  const zones = useGeoJSON('/data/zones_3d.geojson');
  const green = useGeoJSON('/data/green_3d.geojson');
  const water = useGeoJSON('/data/water_lines_3d.geojson');
  const roadsMajor = useGeoJSON('/data/roads_major_3d.geojson');
  const natRidges = useGeoJSON('/data/natural_ridgelines.geojson');

  // method별
  const m1Heat = useGeoJSON(method === 'm1' ? '/data/method1_heatmap.geojson' : null);
  const m1Edges = useGeoJSON(method === 'm1' ? '/data/method1_edges.geojson' : null);
  const m2Regions = useGeoJSON(method === 'm2' ? '/data/method2_regions.geojson' : null);
  const m2B = useGeoJSON(method === 'm2' ? '/data/method2_boundaries.geojson' : null);
  const m3 = useGeoJSON(method === 'm3' ? '/data/method3_levelsets.geojson' : null);
  const m4 = useGeoJSON(method === 'm4' ? '/data/method4_validated.geojson' : null);
  const m5 = useGeoJSON(method === 'm5' ? '/data/method5_persistent.geojson' : null);
  const m6C = useGeoJSON(method === 'm6' ? '/data/method6_ncut.geojson' : null);
  const m6B = useGeoJSON(method === 'm6' ? '/data/method6_boundaries.geojson' : null);
  const m7R = useGeoJSON(method === 'm7' ? '/data/method7_regions.geojson' : null);
  const m7B = useGeoJSON(method === 'm7' ? '/data/method7_boundaries.geojson' : null);
  const m8 = useGeoJSON(method === 'm8' ? '/data/method8_snapped.geojson' : null);

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;
    const cam = { ...DEFAULT_CAMERA, ...(camera || {}) };
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLE as any,
      center: [cam.lon, cam.lat],
      zoom: cam.zoom,
      pitch: cam.pitch,
      bearing: cam.bearing,
      attributionControl: false,
      antialias: true,
      preserveDrawingBuffer: true,
      interactive,
    });
    mapRef.current = map;
    const overlay = new MapboxOverlay({ interleaved: false, layers: [] });
    map.addControl(overlay as any);
    overlayRef.current = overlay;
    map.on('load', () => setReady(true));
    return () => {
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, [camera?.lat, camera?.lon, camera?.zoom, camera?.pitch, camera?.bearing, interactive]);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const layers: any[] = [];
    if (terrain) layers.push(terrainLayer(terrain));
    if (zones) layers.push(zonesLayer(zones));
    if (green) layers.push(greenLayer(green));

    // method 가 'regions' 타입이면 building 전에 그림
    if (method === 'm1' && m1Heat) layers.push(method1HeatmapLayer(m1Heat));
    if (method === 'm2' && m2Regions) layers.push(method2RegionsLayer(m2Regions));
    if (method === 'm6' && m6C) layers.push(method6CellsLayer(m6C));
    if (method === 'm7' && m7R) layers.push(method7RegionsLayer(m7R));

    if (natRidges) {
      const rl = naturalRidgesLayer(natRidges);
      if (Array.isArray(rl)) layers.push(...rl); else layers.push(rl);
    }
    if (water) {
      const wl = naturalWaterLayer(water);
      if (Array.isArray(wl)) layers.push(...wl); else layers.push(wl);
    }
    if (roadsMajor) layers.push(roadsMajorLayer(roadsMajor));

    // method 경계선
    if (method === 'm1' && m1Edges) layers.push(method1EdgesLayer(m1Edges));
    if (method === 'm2' && m2B) layers.push(method2BoundariesLayer(m2B));
    if (method === 'm3' && m3) layers.push(method3LevelsetLayer(m3));
    if (method === 'm4' && m4) layers.push(method4ValidatedLayer(m4));
    if (method === 'm5' && m5) layers.push(method5PersistentLayer(m5));
    if (method === 'm6' && m6B) layers.push(method6BoundariesLayer(m6B));
    if (method === 'm7' && m7B) layers.push(method7BoundariesLayer(m7B));
    if (method === 'm8' && m8) {
      const ml = method8SnappedLayer(m8);
      if (Array.isArray(ml)) layers.push(...ml); else layers.push(ml);
    }
    overlay.setProps({ layers });
  }, [method, terrain, zones, green, water, roadsMajor, natRidges,
      m1Heat, m1Edges, m2Regions, m2B, m3, m4, m5, m6C, m6B, m7R, m7B, m8, ready]);

  return (
    <div className={className ?? 'absolute inset-0'}>
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
