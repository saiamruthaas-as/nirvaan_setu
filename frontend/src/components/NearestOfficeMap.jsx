import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
// Reuse the already-configured icon helper (includes L.Icon.Default.mergeOptions fix)
import { createCustomPin } from "./IssueHeatmap";
import { nodalOfficers } from "../mock/nodalOfficers";

/**
 * NearestOfficeMap
 * Displays nodal officer locations on an interactive Leaflet map.
 * Marker icons are provided by createCustomPin() from IssueHeatmap.jsx,
 * which already applies the L.Icon.Default fix — no duplication needed.
 *
 * Props:
 *   height  - CSS height string for the map container (default "400px")
 */
const NearestOfficeMap = ({ height = "400px" }) => {
  const centre = [12.9716, 77.5946]; // Bengaluru city centre

  return (
    <div style={{ height, width: "100%" }}>
      <MapContainer
        center={centre}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%", zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          maxZoom={18}
        />
        {nodalOfficers.map((officer) => (
          <Marker
            key={officer.id}
            position={officer.position}
            icon={createCustomPin(officer.count, officer.intensity)}
          >
            <Popup>
              <div style={{ minWidth: 180 }}>
                <p style={{ fontWeight: 700, marginBottom: 4 }}>{officer.name}</p>
                <p style={{ fontSize: 12, color: "#555", marginBottom: 2 }}>{officer.designation}</p>
                <p style={{ fontSize: 11, color: "#777", marginBottom: 2 }}>{officer.email}</p>
                <p style={{ fontSize: 11, color: "#777" }}>{officer.phone}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default NearestOfficeMap;
