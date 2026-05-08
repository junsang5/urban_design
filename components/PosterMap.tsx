'use client';
import { useEffect, useRef, useState } from 'react';
import maplibregl, { Map as MapLibreMap } from 'maplibre-gl';
import { MapboxOverlay } from '@deck.gl/mapbox';
import 'maplibre-gl/dist/maplibre-gl.css';

import { ANAM, MAP_STYLE } from '@/lib/config';
import { useGeoJSON } from '@/lib/hooks';
import {
  buildingsLayer, zonesLayer, contoursLayer,
  roadsMajorLayer, roadsAllLayer, railLayer, greenLayer, sangwonLayer,
  terrainLayer, labelsLayer,
  naturalPeaksLayer,
  naturalRidgeWallLayer, naturalWaterWallLayer, roadsMajorWallLayer,
} from '@/lib/layers';

// 포스터 고정 카메라 — 북쪽 위, 살짝 틸트
const POSTER_VIEW = {
  latitude: ANAM.lat + 0.001,
  longitude: ANAM.lon + 0.001,
  zoom: 13.55,
  pitch: 38,
  bearing: -15,
};

export default function PosterMap() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const [ready, setReady] = useState(false);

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
  const labels = useGeoJSON('/data/labels_3d.geojson');
  const natRidges = useGeoJSON('/data/natural_ridgelines.geojson');
  const natPeaks = useGeoJSON('/data/natural_peaks.geojson');

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: MAP_STYLE as any,
      center: [POSTER_VIEW.longitude, POSTER_VIEW.latitude],
      zoom: POSTER_VIEW.zoom,
      pitch: POSTER_VIEW.pitch,
      bearing: POSTER_VIEW.bearing,
      attributionControl: false,
      antialias: true,
      // puppeteer capture 호환
      preserveDrawingBuffer: true,
      interactive: true,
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
  }, []);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const layers: any[] = [];
    if (terrain) layers.push(terrainLayer(terrain));
    if (zones) layers.push(zonesLayer(zones));
    if (green) layers.push(greenLayer(green));
    if (contours) layers.push(contoursLayer(contours));
    // 자연 경계 = 3D 벽 (건물보다 살짝 높음, 반투명).
    if (natRidges) layers.push(naturalRidgeWallLayer(natRidges, 200, 6));
    if (water) layers.push(naturalWaterWallLayer(water, 110, 7));
    if (buildings) layers.push(buildingsLayer(buildings));
    if (roadsAll) layers.push(roadsAllLayer(roadsAll));
    if (roadsMajor) layers.push(roadsMajorLayer(roadsMajor));
    // 간선도로도 반투명 벽으로 추가 (낮고 더 투명)
    if (roadsMajor) layers.push(roadsMajorWallLayer(roadsMajor, 60, 5));
    if (rail) layers.push(railLayer(rail));
    if (natPeaks) layers.push(naturalPeaksLayer(natPeaks));
    if (sangwon) layers.push(sangwonLayer(sangwon, () => {}));
    // 포스터에서는 라벨 제거 (깔끔한 시각 우선)
    overlay.setProps({ layers });
  }, [buildings, terrain, zones, contours, water, roadsMajor, roadsAll, rail, green, sangwon, labels, natRidges, natPeaks, ready]);

  return (
    <div className="absolute inset-0">
      <div ref={mapContainer} className="absolute inset-0 w-full h-full" style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
