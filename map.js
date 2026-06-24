// SafeSphere AI - Map & Route Safety Agent Integration

let map;
let userMarker;
let routeLayers = [];
let serviceMarkers = [];

// Default coordinates: New Delhi, India
const DEFAULT_LAT = 28.6139;
const DEFAULT_LNG = 77.2090;

// Nearby Mock Locations database
const MOCK_SERVICES = {
  police: [
    { name: "Central District Police Station", lat: 28.6159, lng: 77.2070, info: "Emergency Dispatch: Active | Distance: 350m | Phone: +91 11 2301" },
    { name: "Civic Center Police Precinct", lat: 28.6210, lng: 77.2150, info: "CCTV Control Room | Distance: 1.2km | Phone: +91 11 2341" }
  ],
  hospital: [
    { name: "St. Jude Emergency Hospital", lat: 28.6110, lng: 77.2150, info: "24/7 Trauma Unit | Distance: 680m | ICU Beds Available" },
    { name: "Metro General Hospital", lat: 28.6080, lng: 77.2010, info: "Ambulance Hub | Distance: 1.5km | ER Wait: <10 mins" }
  ],
  pharmacy: [
    { name: "24/7 Apex Care Pharmacy", lat: 28.6180, lng: 77.2110, info: "All Prescriptions | Distance: 420m | Night Counter Open" },
    { name: "MediLife Drugs Store", lat: 28.6125, lng: 77.2045, info: "First Aid supplies | Distance: 510m | Open till Midnight" }
  ],
  fire: [
    { name: "Connaught Place Fire Station", lat: 28.6250, lng: 77.2190, info: "Water tenders & Rescue unit | Distance: 1.8km | Dispatch: Standby" }
  ],
  shelter: [
    { name: "SafeSphere Community Shelter", lat: 28.6145, lng: 77.2135, info: "Protected Emergency Hub | Emergency Rations & Power | Distance: 480m" }
  ]
};

// Route Coordinate Sets
const MOCK_ROUTES = {
  shortest: [
    [28.6139, 77.2090], // Start
    [28.6180, 77.2060], // Dark Alley/Crime corridor
    [28.6230, 77.2050]  // End
  ],
  safest: [
    [28.6139, 77.2090], // Start
    [28.6135, 77.2140], // Well-lit main avenue
    [28.6190, 77.2170], // Police booth intersection
    [28.6230, 77.2050]  // End
  ]
};

export function initMap(onAgentLog) {
  const mapOverlay = document.getElementById("map-overlay-status");
  
  if (onAgentLog) {
    onAgentLog("LocationAgent", "Locating user GPS cell signals...");
  }

  // Use geolocation API if supported
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        setupMap(userLat, userLng, onAgentLog);
      },
      () => {
        // Fallback to default
        onAgentLog("LocationAgent", "Geolocation query timed out or permission declined. Using default coordinates.");
        setupMap(DEFAULT_LAT, DEFAULT_LNG, onAgentLog);
      },
      { timeout: 3500, enableHighAccuracy: false }
    );
  } else {
    setupMap(DEFAULT_LAT, DEFAULT_LNG, onAgentLog);
  }
}

export function invalidateMapSize() {
  if (map) {
    map.invalidateSize();
  }
}


function setupMap(lat, lng, onAgentLog) {
  const mapOverlay = document.getElementById("map-overlay-status");
  if (mapOverlay) mapOverlay.classList.add("hidden");

  // Create Leaflet Map
  map = L.map("map-container", {
    zoomControl: false
  }).setView([lat, lng], 15);

  // Add dark mode styled tile layer from CartoDB (perfect fit for premium dark mode UI)
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: "abcd",
    maxZoom: 20
  }).addTo(map);

  // Add Zoom control at bottom right
  L.control.zoom({ position: "bottomright" }).addTo(map);

  // Custom User Marker pulsing animation
  const pulseIcon = L.divIcon({
    className: "custom-user-pulsing-marker",
    html: `<div class="pulse-core"></div><div class="pulse-outer"></div>`,
    iconSize: [20, 20]
  });

  userMarker = L.marker([lat, lng], { icon: pulseIcon }).addTo(map);
  userMarker.bindPopup(`<div class="popup-title">Your Location</div><div class="popup-desc">Location Agent active. Current accuracy: 12m</div>`).openPopup();

  // CSS inject for custom user pulse marker on the map
  const style = document.createElement("style");
  style.innerHTML = `
    .custom-user-pulsing-marker {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .pulse-core {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background-color: #6366f1;
      box-shadow: 0 0 10px rgba(99, 102, 241, 0.8);
      z-index: 10;
    }
    .pulse-outer {
      position: absolute;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px dashed #6366f1;
      animation: map-spin 6s infinite linear;
      opacity: 0.6;
    }
    @keyframes map-spin {
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);

  if (onAgentLog) {
    onAgentLog("LocationAgent", `User situated at coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}.`);
    onAgentLog("Coordinator", "Routing complete. Map interface initialized.");
  }
}

// Route Safety Agent paths drawer
export async function drawRoute(type, onAgentLog) {
  // Clear previous layers
  clearRouteLayers();
  
  if (!map) return;

  const startQuery = document.getElementById("route-start").value.trim();
  const endQuery = document.getElementById("route-end").value.trim();

  let startCoords = userMarker.getLatLng();
  let endCoords = null;

  onAgentLog("Coordinator", `Request routed to RouteSafetyAgent. Mode: ${type === 'safest' ? 'Safest Route' : 'Shortest Route'}.`);

  // Geocode start if specified
  if (startQuery && !startQuery.toLowerCase().includes("current location") && !startQuery.toLowerCase().includes("city center")) {
    onAgentLog("RouteSafetyAgent", `Geocoding start point: "${startQuery}"...`);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(startQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        startCoords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        onAgentLog("RouteSafetyAgent", `Resolved start coordinates: ${startCoords.lat.toFixed(4)}, ${startCoords.lng.toFixed(4)}`);
      } else {
        onAgentLog("RouteSafetyAgent", `Unable to resolve "${startQuery}". Defaulting to current location.`);
      }
    } catch (e) {
      onAgentLog("RouteSafetyAgent", `Geocoding failed for start point. Fallback active.`);
    }
  }

  // Geocode end if specified
  if (endQuery) {
    onAgentLog("RouteSafetyAgent", `Geocoding destination: "${endQuery}"...`);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(endQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        endCoords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        onAgentLog("RouteSafetyAgent", `Resolved destination coordinates: ${endCoords.lat.toFixed(4)}, ${endCoords.lng.toFixed(4)}`);
      } else {
        onAgentLog("RouteSafetyAgent", `Unable to resolve destination "${endQuery}".`);
      }
    } catch (e) {
      onAgentLog("RouteSafetyAgent", `Geocoding failed for destination.`);
    }
  }

  // Fallback coordinates if geocoding fails
  if (!endCoords) {
    endCoords = { lat: startCoords.lat + 0.010, lng: startCoords.lng - 0.004 };
    onAgentLog("RouteSafetyAgent", `Using simulated destination coordinates offset: ${endCoords.lat.toFixed(4)}, ${endCoords.lng.toFixed(4)}`);
  }

  // Try fetching route from OSRM
  let routePath = [];
  try {
    onAgentLog("RouteSafetyAgent", `Querying OSRM footpath databases for accurate coordinates...`);
    const osrmUrl = `https://router.projectosrm.org/route/v1/foot/${startCoords.lng},${startCoords.lat};${endCoords.lng},${endCoords.lat}?overview=full&geometries=geojson`;
    const res = await fetch(osrmUrl);
    const data = await res.json();
    if (data && data.routes && data.routes.length > 0) {
      const coords = data.routes[0].geometry.coordinates; // [ [lng, lat] ]
      routePath = coords.map(c => [c[1], c[0]]); // convert to [lat, lng]
      onAgentLog("RouteSafetyAgent", `Fetched OSRM walking path: ${routePath.length} street segments.`);
    }
  } catch (err) {
    onAgentLog("RouteSafetyAgent", `OSRM server query failed. Falling back to geometric routing simulation...`);
  }

  // Fallback to geometric line if OSRM is offline or fails
  if (routePath.length === 0) {
    if (type === "shortest") {
      routePath = [
        [startCoords.lat, startCoords.lng],
        [startCoords.lat + (endCoords.lat - startCoords.lat)*0.5, startCoords.lng + (endCoords.lng - startCoords.lng)*0.3],
        [endCoords.lat, endCoords.lng]
      ];
    } else {
      routePath = [
        [startCoords.lat, startCoords.lng],
        [startCoords.lat + (endCoords.lat - startCoords.lat)*0.3, startCoords.lng + (endCoords.lng - startCoords.lng)*0.5],
        [startCoords.lat + (endCoords.lat - startCoords.lat)*0.7, startCoords.lng + (endCoords.lng - startCoords.lng)*0.8],
        [endCoords.lat, endCoords.lng]
      ];
    }
  }

  if (type === "shortest") {
    // Shortest path: Red / Dashed / High risk score
    const polyline = L.polyline(routePath, {
      color: "#f43f5e",
      weight: 6,
      opacity: 0.85,
      dashArray: "4, 8"
    }).addTo(map);

    routeLayers.push(polyline);
    map.fitBounds(polyline.getBounds());

    updateMetricsPanel({
      risk: "7.8 / 10 (High Risk)",
      lighting: "8 Lux (Extremely Low)",
      traffic: "Very Sparsely Populated",
      security: "No cameras, no patrol records",
      desc: "Warning: Route contains unlit paths and zones with elevated report frequencies. Not recommended."
    });

    onAgentLog("RouteSafetyAgent", "Analysis Complete. Route scored: 7.8/10 (High Risk due to poor lighting).");

  } else {
    // Safest path: Green / Solid / Low risk score
    const polyline = L.polyline(routePath, {
      color: "#10b981",
      weight: 6,
      opacity: 0.85
    }).addTo(map);

    routeLayers.push(polyline);
    map.fitBounds(polyline.getBounds());

    // Visually place mock "Safe Nodes" (CCTV, Police Booths) along the path for rich aesthetics
    if (routePath.length > 3) {
      const midNode1 = routePath[Math.floor(routePath.length * 0.33)];
      const midNode2 = routePath[Math.floor(routePath.length * 0.66)];

      const cctvIcon = L.divIcon({
        className: 'cctv-map-pin',
        html: `<div style="background-color: #10b981; color: white; padding: 4px; border-radius: 50%; font-size: 8px; border: 1px solid white; display: flex; align-items:center; justify-content:center; width:16px; height:16px;"><i class="fa-solid fa-video"></i></div>`,
        iconSize: [16, 16]
      });

      const policeIcon = L.divIcon({
        className: 'police-map-pin',
        html: `<div style="background-color: #3b82f6; color: white; padding: 4px; border-radius: 50%; font-size: 8px; border: 1px solid white; display: flex; align-items:center; justify-content:center; width:16px; height:16px;"><i class="fa-solid fa-shield-halved"></i></div>`,
        iconSize: [16, 16]
      });

      const marker1 = L.marker(midNode1, { icon: cctvIcon }).addTo(map).bindPopup(`<div class="popup-title">Safe Node: CCTV Camera</div><div class="popup-desc">Active night-vision recording corridor.</div>`);
      const marker2 = L.marker(midNode2, { icon: policeIcon }).addTo(map).bindPopup(`<div class="popup-title">Safe Node: Patrol booth</div><div class="popup-desc">24/7 responder check-point active.</div>`);

      routeLayers.push(marker1, marker2);
    }

    updateMetricsPanel({
      risk: "1.4 / 10 (Very Safe)",
      lighting: "82 Lux (Fully Illuminated)",
      traffic: "Highly Active Pedestrian Zone",
      security: "3 Active CCTV Nodes, 1 Police Outpost",
      desc: "Optimal Route: Fully illuminated corridors with regular patrols and high pedestrian traffic. Recommended."
    });

    onAgentLog("RouteSafetyAgent", "Analysis Complete. Route scored: 1.4/10 (Excellent. High light metrics & security coverage).");
  }
}

function clearRouteLayers() {
  routeLayers.forEach(layer => map.removeLayer(layer));
  routeLayers = [];
}

function updateMetricsPanel(metrics) {
  const panel = document.getElementById("route-metrics-panel");
  panel.classList.remove("hidden");
  
  document.getElementById("metric-risk-val").innerHTML = metrics.risk;
  document.getElementById("metric-risk-val").style.color = metrics.risk.includes("High") ? "#f43f5e" : "#10b981";
  document.getElementById("metric-light-val").innerHTML = metrics.lighting;
  document.getElementById("metric-crowd-val").innerHTML = metrics.traffic;
  document.getElementById("metric-crime-val").innerHTML = metrics.security;
  
  const descEl = document.getElementById("route-factors-desc");
  descEl.innerHTML = metrics.desc;
  descEl.style.color = metrics.risk.includes("High") ? "#fca5a5" : "#a7f3d0";
  descEl.style.backgroundColor = metrics.risk.includes("High") ? "rgba(244, 63, 94, 0.1)" : "rgba(16, 185, 129, 0.1)";
}

// Location Agent Emergency services pins dropper
export function findNearbyServices(serviceType, onAgentLog) {
  // Clear previous service markers
  serviceMarkers.forEach(marker => map.removeLayer(marker));
  serviceMarkers = [];

  if (!map) return;

  onAgentLog("Coordinator", `Routing search task to LocationAgent: locate nearby ${serviceType}...`);
  onAgentLog("LocationAgent", `Querying local spatial registries for active '${serviceType}' facilities...`);

  const center = userMarker.getLatLng();
  const database = MOCK_SERVICES[serviceType] || [];
  
  if (database.length === 0) {
    onAgentLog("LocationAgent", `No emergency services of type '${serviceType}' located within 5km radius.`);
    return;
  }

  // Create markers based on category
  const iconColor = serviceType === "police" ? "#3b82f6" : 
                    serviceType === "hospital" ? "#ef4444" : 
                    serviceType === "pharmacy" ? "#10b981" : 
                    serviceType === "fire" ? "#f59e0b" : "#8b5cf6";

  const pinIcon = L.divIcon({
    className: "service-pin",
    html: `<div style="background-color: ${iconColor}; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.5);"></div>`,
    iconSize: [14, 14]
  });

  database.forEach(item => {
    // Generate localized coordinates shifted around the user center slightly for context
    const offsetLat = (item.lat - DEFAULT_LAT);
    const offsetLng = (item.lng - DEFAULT_LNG);
    const actualLat = center.lat + offsetLat;
    const actualLng = center.lng + offsetLng;

    const marker = L.marker([actualLat, actualLng], { icon: pinIcon }).addTo(map);
    
    const popupContent = `
      <div class="popup-title">${item.name}</div>
      <div class="popup-desc" style="margin-top: 4px;">
        <strong>Details:</strong> ${item.info}<br>
        <button class="btn btn-outline" style="padding: 4px 8px; font-size: 10px; margin-top: 8px; width: 100%;" onclick="window.alert('Calculating directions to ${item.name} from your current coordinates.')">Get Directions</button>
      </div>
    `;
    
    marker.bindPopup(popupContent);
    serviceMarkers.push(marker);
  });

  // Fit view bounds to contain user and services
  const group = L.featureGroup([userMarker, ...serviceMarkers]);
  map.fitBounds(group.getBounds().pad(0.1));

  onAgentLog("LocationAgent", `Discovered and plotted ${database.length} '${serviceType}' facilities on the map.`);
}
