'use client';
import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap } from 'maplibre-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import 'maplibre-gl/dist/maplibre-gl.css';

import { INITIAL_VIEW, MAP_STYLE } from '@/lib/config';
import { useGeoJSON } from '@/lib/hooks';
import {
  buildingsLayer, zonesLayer, contoursLayer, waterLayer,
  roadsMajorLayer, roadsAllLayer, railLayer, greenLayer, sangwonLayer, craterLayer,
  terrainLayer, labelsLayer,
  method1HeatmapLayer, method1EdgesLayer,
  method2RegionsLayer, method2BoundariesLayer,
  method3LevelsetLayer,
  method4ValidatedLayer,
  method5PersistentLayer,
  method6CellsLayer, method6BoundariesLayer,
  method7RegionsLayer, method7BoundariesLayer,
  method8SnappedLayer,
  naturalRidgesLayer, naturalPeaksLayer, naturalWaterLayer,
} from '@/lib/layers';
import type { MethodKey } from './MethodSwitcher';

export default function Map({ method = 'none' as MethodKey }: { method?: MethodKey }) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState<any>(null);

  // 기본 레이어
  const terrain = useGeoJSON('/data/terrain_cells.geojson');
  const buildings = useGeoJSON('/data/buildings_3d.geojson');
  const zones = useGeoJSON('/data/zones_3d.geojson');
  const contours = useGeoJSON('/data/contours_3d.geojson');
  const water = useGeoJSON('/data/water_lines_3d.geojson');
  const roadsMajor = useGeoJSON('/data/roads_major_3d.geojson');
  const roadsAll = useGeoJSON('/data/roads_all_3d.geojson');
  const rail = useGeoJSON('/data/rail_3d.geojson');
  const green = useGeoJSON('/data/green_3d.geojson');
  const sangwon = useGeoJSON('/data/sangwon_3d.geojson');
  const crater = useGeoJSON('/data/crater_ring_3d.geojson');
  const labels = useGeoJSON('/data/labels_3d.geojson');

  // Method 데이터
  const m1Heat = useGeoJSON('/data/method1_heatmap.geojson');
  const m1Edges = useGeoJSON('/data/method1_edges.geojson');
  const m2Regions = useGeoJSON('/data/method2_regions.geojson');
  const m2Boundaries = useGeoJSON('/data/method2_boundaries.geojson');
  const m3Levelset = useGeoJSON('/data/method3_levelsets.geojson');
  const m4Validated = useGeoJSON('/data/method4_validated.geojson');
  const m5Persistent = useGeoJSON('/data/method5_persistent.geojson');
  const m6Cells = useGeoJSON('/data/method6_ncut.geojson');
  const m6Boundaries = useGeoJSON('/data/method6_boundaries.geojson');
  const m7Regions = useGeoJSON('/data/method7_regions.geojson');
  const m7Boundaries = useGeoJSON('/data/method7_boundaries.geojson');
  const natRidges = useGeoJSON('/data/natural_ridgelines.geojson');
  const natPeaks = useGeoJSON('/data/natural_peaks.geojson');
  const m8Snapped = useGeoJSON('/data/method8_snapped.geojson');

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLE as any,
      center: [INITIAL_VIEW.longitude, INITIAL_VIEW.latitude],
      zoom: INITIAL_VIEW.zoom,
      pitch: INITIAL_VIEW.pitch,
      bearing: INITIAL_VIEW.bearing,
      attributionControl: false,
      antialias: true,
    });
    mapRef.current = map;

    const overlay = new MapboxOverlay({ interleaved: false, layers: [] });
    map.addControl(overlay as any);
    overlayRef.current = overlay;

    map.on('load', () => setReady(true));
    map.on('error', (e: any) => console.error('[Map] ERROR', e?.error?.message || e));

    return () => {
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const layers: any[] = [];
    // 기본 레이어 항상 표시
    if (terrain) layers.push(terrainLayer(terrain));
    if (zones) layers.push(zonesLayer(zones));
    if (green) layers.push(greenLayer(green));

    // Method별 additional layers
    if (method === 'm1') {
      if (m1Heat) layers.push(method1HeatmapLayer(m1Heat));
    } else if (method === 'm2') {
      if (m2Regions) layers.push(method2RegionsLayer(m2Regions));
    } else if (method === 'm6') {
      if (m6Cells) layers.push(method6CellsLayer(m6Cells));
    } else if (method === 'm7') {
      if (m7Regions) layers.push(method7RegionsLayer(m7Regions));
    }

    // 지형 위의 공통 레이어
    if (contours) layers.push(contoursLayer(contours));
    // 자연 경계 (능선·봉우리) — 지형 위에 항상 표시
    if (natRidges) {
      const rl = naturalRidgesLayer(natRidges);
      if (Array.isArray(rl)) layers.push(...rl); else layers.push(rl);
    }
    if (buildings) layers.push(buildingsLayer(buildings));
    // 하천 — 강화된 두 겹
    if (water) {
      const wl = naturalWaterLayer(water);
      if (Array.isArray(wl)) layers.push(...wl); else layers.push(wl);
    }
    if (roadsAll) layers.push(roadsAllLayer(roadsAll));
    if (roadsMajor) layers.push(roadsMajorLayer(roadsMajor));
    if (rail) layers.push(railLayer(rail));
    // 봉우리 (하천·도로 위)
    if (natPeaks) layers.push(naturalPeaksLayer(natPeaks));
    if (sangwon) layers.push(sangwonLayer(sangwon, (info: any) => setHovered(info)));

    // Method의 선/벽 상위 레이어
    if (method === 'm1') {
      if (m1Edges) layers.push(method1EdgesLayer(m1Edges));
    } else if (method === 'm2') {
      if (m2Boundaries) layers.push(method2BoundariesLayer(m2Boundaries));
    } else if (method === 'm3') {
      if (m3Levelset) layers.push(method3LevelsetLayer(m3Levelset));
    } else if (method === 'm4') {
      if (m4Validated) layers.push(method4ValidatedLayer(m4Validated));
    } else if (method === 'm5') {
      if (m5Persistent) layers.push(method5PersistentLayer(m5Persistent));
    } else if (method === 'm6') {
      if (m6Boundaries) layers.push(method6BoundariesLayer(m6Boundaries));
    } else if (method === 'm7') {
      if (m7Boundaries) layers.push(method7BoundariesLayer(m7Boundaries));
    } else if (method === 'm8') {
      if (m8Snapped) {
        const ml = method8SnappedLayer(m8Snapped);
        if (Array.isArray(ml)) layers.push(...ml); else layers.push(ml);
      }
    }

    // 고대 800m crater 링은 제거됨 (사용자 요청)
    if (labels) layers.push(labelsLayer(labels));

    overlay.setProps({ layers });
  }, [method, buildings, terrain, zones, contours, water, roadsMajor, roadsAll, rail, green, sangwon, crater, labels,
      m1Heat, m1Edges, m2Regions, m2Boundaries, m3Levelset, m4Validated, m5Persistent, m6Cells, m6Boundaries, m7Regions, m7Boundaries, m8Snapped, natRidges, natPeaks, ready]);

  return (
    <div className="absolute inset-0">
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" style={{ width: '100%', height: '100%' }} />
      {hovered?.object && (
        <div
          className="pointer-events-none fixed z-50 rounded-lg bg-ink-800/95 backdrop-blur-sm border border-white/10 px-3 py-2 text-xs shadow-xl"
          style={{ left: hovered.x + 12, top: hovered.y + 12 }}
        >
          <div className="font-semibold text-amber-500 mb-1">
            {hovered.object.상권_코드_명}
          </div>
          <div className="num text-ink-300">
            <div>유형: {hovered.object.상권_구분_코드_명}</div>
            <div>행정동: {hovered.object.행정동_코드_명}</div>
            <div>월매출: {((hovered.object.총매출 || 0) / 1e8).toFixed(1)}억</div>
            <div>20대 매출: {(hovered.object.비중_20대 || 0).toFixed(1)}%</div>
            <div>야간 매출: {(hovered.object.비중_야간 || 0).toFixed(1)}%</div>
            <div>상주 20대: {(hovered.object.상주_20대_비중 || 0).toFixed(1)}%</div>
          </div>
        </div>
      )}
    </div>
  );
}
