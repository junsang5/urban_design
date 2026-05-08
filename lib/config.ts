export const ANAM = { lat: 37.5872, lon: 127.0297 };
export const KU = { lat: 37.5895, lon: 127.0321 };

export const INITIAL_VIEW = {
  latitude: ANAM.lat + 0.004,
  longitude: ANAM.lon + 0.002,
  zoom: 14.5,
  pitch: 52,
  bearing: -22,
};

// 밝은 베이스맵 (CARTO Positron light)
export const MAP_STYLE = {
  version: 8,
  sources: {
    basemap: {
      type: 'raster',
      tiles: [
        'https://basemaps.cartocdn.com/rastertiles/light_nolabels/{z}/{x}/{y}@2x.png',
      ],
      tileSize: 256,
      attribution: '© CARTO © OpenStreetMap',
    },
  },
  layers: [
    { id: 'background', type: 'background', paint: { 'background-color': '#f5f2ec' } },
    { id: 'basemap', type: 'raster', source: 'basemap', paint: { 'raster-opacity': 0.4, 'raster-saturation': -0.2 } },
  ],
};

// 크림·베이지 + 코랄 악센트
export const COLORS = {
  crimson: [220, 95, 80],     // coral (reference style)
  amber: [230, 170, 100],     // warm sand
  ink: [60, 55, 50],          // warm dark
  fg: [40, 38, 35],
  muted: [140, 130, 120],
  water: [140, 170, 200],     // soft blue
  paper: [244, 240, 232],     // cream paper
};
