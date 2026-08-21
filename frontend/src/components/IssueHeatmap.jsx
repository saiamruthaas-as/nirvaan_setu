import React, { useState } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default leaflet marker icon assets in bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom colored div icons for zone pins
export const createCustomPin = (count, intensity) => {
  const bgColor =
    intensity === 'high'
      ? '#ba1a1a'
      : intensity === 'med'
      ? '#f5921e'
      : '#2e7d32';

  return L.divIcon({
    className: 'custom-heat-pin',
    html: `
      <div style="
        background-color: ${bgColor};
        color: white;
        font-weight: 700;
        font-size: 11px;
        border-radius: 9999px;
        padding: 2px 7px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.3);
        border: 2px solid white;
        white-space: nowrap;
        display: flex;
        align-items: center;
        gap: 3px;
      ">
        <span style="width: 6px; height: 6px; border-radius: 9999px; background: white;"></span>
        ${count}
      </div>
    `,
    iconSize: [40, 20],
    iconAnchor: [20, 10],
  });
};

// Bengaluru Civic Cluster Data with Lat/Lng and Density Levels
export const CIVIC_HEAT_CLUSTERS = [
  {
    id: 'malleshwaram',
    name: 'Malleshwaram (Zone 4)',
    center: [12.9982, 77.5704],
    intensity: 'high',
    count: 14,
    openIssues: 'Potholes (8), Water pipeline (4), Streetlights (2)',
    resolutionRate: '88%',
    radius: 1200,
    color: '#ba1a1a',
    fillColor: '#ba1a1a',
  },
  {
    id: 'kr_market',
    name: 'KR Market & City Market',
    center: [12.9654, 77.5772],
    intensity: 'high',
    count: 11,
    openIssues: 'Garbage accumulation (7), Drain blockage (4)',
    resolutionRate: '82%',
    radius: 1000,
    color: '#ba1a1a',
    fillColor: '#ba1a1a',
  },
  {
    id: 'indiranagar',
    name: 'Indiranagar (100ft Road)',
    center: [12.9784, 77.6408],
    intensity: 'med',
    count: 8,
    openIssues: 'Footpath damage (5), Low voltage (3)',
    resolutionRate: '92%',
    radius: 900,
    color: '#f5921e',
    fillColor: '#f5921e',
  },
  {
    id: 'shivajinagar',
    name: 'Shivajinagar Bus Depot Zone',
    center: [12.9856, 77.6033],
    intensity: 'med',
    count: 6,
    openIssues: 'Waste disposal (4), Storm drain (2)',
    resolutionRate: '90%',
    radius: 800,
    color: '#f5921e',
    fillColor: '#f5921e',
  },
  {
    id: 'jayanagar',
    name: 'Jayanagar 4th Block',
    center: [12.9299, 77.5824],
    intensity: 'low',
    count: 3,
    openIssues: 'Tree branch trimming (2), Signage (1)',
    resolutionRate: '98%',
    radius: 650,
    color: '#2e7d32',
    fillColor: '#2e7d32',
  },
  {
    id: 'koramangala',
    name: 'Koramangala 5th Block',
    center: [12.9352, 77.6245],
    intensity: 'low',
    count: 2,
    openIssues: 'Water meter query (1), Pothole (1)',
    resolutionRate: '96%',
    radius: 600,
    color: '#2e7d32',
    fillColor: '#2e7d32',
  },
];

/**
 * IssueHeatmap Component
 * Real OpenStreetMap + Leaflet density heat gradient layer centered on Bengaluru.
 */
export const IssueHeatmap = ({ height = '280px', className = '' }) => {
  const [activeZone, setActiveZone] = useState(null);
  const bengaluruCenter = [12.9716, 77.5946];

  return (
    <div className={`relative w-full rounded-xl overflow-hidden border border-border-subtle shadow-xs ${className}`}>
      {/* Map Container */}
      <div style={{ height, width: '100%' }}>
        <MapContainer
          center={bengaluruCenter}
          zoom={12}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%', zIndex: 1 }}
        >
          {/* CartoDB Positron sleek light tiles for institutional clarity */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            maxZoom={18}
          />

          {/* Render Heat Gradient Circles (Outer Glow + Inner Heat Core) */}
          {CIVIC_HEAT_CLUSTERS.map((cluster) => (
            <React.Fragment key={`heat-${cluster.id}`}>
              {/* Outer soft ambient density glow */}
              <Circle
                center={cluster.center}
                radius={cluster.radius * 1.5}
                pathOptions={{
                  color: cluster.color,
                  fillColor: cluster.fillColor,
                  fillOpacity: cluster.intensity === 'high' ? 0.22 : cluster.intensity === 'med' ? 0.18 : 0.14,
                  stroke: false,
                }}
              />
              {/* Mid density blend */}
              <Circle
                center={cluster.center}
                radius={cluster.radius}
                pathOptions={{
                  color: cluster.color,
                  fillColor: cluster.fillColor,
                  fillOpacity: cluster.intensity === 'high' ? 0.4 : cluster.intensity === 'med' ? 0.32 : 0.25,
                  weight: 1.5,
                  opacity: 0.5,
                }}
              />
              {/* Intense focal heat core */}
              <Circle
                center={cluster.center}
                radius={cluster.radius * 0.45}
                pathOptions={{
                  color: cluster.color,
                  fillColor: cluster.fillColor,
                  fillOpacity: cluster.intensity === 'high' ? 0.65 : cluster.intensity === 'med' ? 0.5 : 0.4,
                  weight: 2,
                  opacity: 0.8,
                }}
              />
              {/* Interactive Zone Marker with Popup */}
              <Marker
                position={cluster.center}
                icon={createCustomPin(cluster.count, cluster.intensity)}
                eventHandlers={{
                  click: () => setActiveZone(cluster),
                }}
              >
                <Popup>
                  <div className="p-1 max-w-[200px]">
                    <h4 className="font-bold text-xs text-navy-ink">{cluster.name}</h4>
                    <p className="text-[11px] text-gray-600 mt-1">
                      <strong>{cluster.count} Open Issues</strong>
                    </p>
                    <p className="text-[10px] text-gray-500 mt-0.5">{cluster.openIssues}</p>
                    <div className="mt-1.5 pt-1.5 border-t border-gray-200 flex justify-between text-[10px] text-navy-ink font-semibold">
                      <span>Resolution Rate:</span>
                      <span className="text-growth-green font-bold">{cluster.resolutionRate}</span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          ))}
        </MapContainer>
      </div>

      {/* Floating Bottom Info Strip */}
      <div className="absolute bottom-2.5 left-3 right-3 z-[400] flex justify-between items-center pointer-events-none">
        <span className="text-[11px] font-bold text-navy-ink bg-surface-white/95 backdrop-blur-xs px-3 py-1 rounded-full border border-border-subtle shadow-md pointer-events-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-error animate-ping"></span>
          <span>Active Civic Heatmap: 25 Open Issues in Bengaluru Central</span>
        </span>
      </div>
    </div>
  );
};

export default IssueHeatmap;
