import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Radio, MapPin, Compass } from 'lucide-react';
import { useGoogleMaps } from '../contexts/GoogleMapsContext';
import { MapSkeleton } from './Skeletons';
import './Map.css';

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  minHeight: '400px',
};

const defaultCenter = {
  lat: 20.2961,
  lng: 85.8245,
};

const QUICK_LOCATIONS = [
  { label: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
  { label: 'New Delhi', lat: 28.6139, lng: 77.209 },
  { label: 'Mumbai', lat: 19.076, lng: 72.8777 },
  { label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
];

const getStatusHex = (status) => {
  switch (status) {
    case 'pending':
      return '#ef4444';
    case 'accepted':
      return '#f59e0b';
    case 'in-progress':
      return '#2563eb';
    case 'completed':
      return '#10b981';
    default:
      return '#ef4444';
  }
};

const createPinIcon = (color = '#2563eb', label = '') =>
  L.divIcon({
    className: 'custom-leaflet-pin-wrap',
    html: `<div class="custom-leaflet-pin" style="background:${color}"><span>${label}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });

const createLiveGpsIcon = () =>
  L.divIcon({
    className: 'live-gps-marker-wrap',
    html: '<div class="live-gps-pulse"></div><div class="live-gps-core"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const haversineKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const LeafletInteractiveMap = ({
  reports = [],
  onMarkerClick,
  selectedReport,
  selectedLocation,
  onLocationClick,
}) => {
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const selectedMarkerRef = useRef(null);
  const reportMarkersLayerRef = useRef(null);
  const liveMarkerRef = useRef(null);
  const liveCircleRef = useRef(null);
  const watchIdRef = useRef(null);
  const onLocationClickRef = useRef(onLocationClick);
  const onMarkerClickRef = useRef(onMarkerClick);

  onLocationClickRef.current = onLocationClick;
  onMarkerClickRef.current = onMarkerClick;

  const initialCoords = selectedLocation || selectedReport?.location || defaultCenter;
  const [manualLat, setManualLat] = useState(String(initialCoords.lat));
  const [manualLng, setManualLng] = useState(String(initialCoords.lng));
  const [isTracking, setIsTracking] = useState(false);
  const [livePos, setLivePos] = useState(null);
  const [liveError, setLiveError] = useState('');
  const [followLive, setFollowLive] = useState(true);

  const flyToPosition = useCallback((lat, lng, zoomLevel = 15) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([lat, lng], zoomLevel, { duration: 0.7 });
    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.setLatLng([lat, lng]);
    }
  }, []);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapElRef.current || mapInstanceRef.current) return;

    const startLat = Number(initialCoords.lat) || defaultCenter.lat;
    const startLng = Number(initialCoords.lng) || defaultCenter.lng;
    const startZoom = selectedLocation || selectedReport?.location ? 14 : reports.length > 0 ? 5 : 12;

    const map = L.map(mapElRef.current, {
      center: [startLat, startLng],
      zoom: startZoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    reportMarkersLayerRef.current = L.layerGroup().addTo(map);

    if (onLocationClickRef.current) {
      const marker = L.marker([startLat, startLng], {
        draggable: true,
        icon: createPinIcon('#2563eb', '📍'),
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        const lat = Number(pos.lat.toFixed(6));
        const lng = Number(pos.lng.toFixed(6));
        setManualLat(String(lat));
        setManualLng(String(lng));
        map.panTo([lat, lng]);
        onLocationClickRef.current?.({ lat, lng });
      });

      selectedMarkerRef.current = marker;

      map.on('click', (e) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        setManualLat(String(lat));
        setManualLng(String(lng));
        marker.setLatLng([lat, lng]);
        map.flyTo([lat, lng], Math.max(map.getZoom(), 14), { duration: 0.5 });
        onLocationClickRef.current?.({ lat, lng });
      });
    }

    mapInstanceRef.current = map;

    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      map.remove();
      mapInstanceRef.current = null;
      selectedMarkerRef.current = null;
      reportMarkersLayerRef.current = null;
      liveMarkerRef.current = null;
      liveCircleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync whenever parent selectedLocation changes (from search, GPS, or quick pick)
  useEffect(() => {
    if (!selectedLocation || selectedLocation.lat == null || selectedLocation.lng == null) return;
    const lat = Number(selectedLocation.lat);
    const lng = Number(selectedLocation.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    setManualLat(String(Number(lat.toFixed(6))));
    setManualLng(String(Number(lng.toFixed(6))));
    flyToPosition(lat, lng, 15);
  }, [selectedLocation, flyToPosition]);

  // Sync whenever selectedReport changes
  useEffect(() => {
    if (!selectedReport?.location) return;
    const { lat, lng } = selectedReport.location;
    if (lat == null || lng == null) return;
    setManualLat(String(Number(Number(lat).toFixed(6))));
    setManualLng(String(Number(Number(lng).toFixed(6))));
    mapInstanceRef.current?.flyTo([lat, lng], 15, { duration: 0.7 });
  }, [selectedReport]);

  // Render report pins on Leaflet map
  useEffect(() => {
    const layer = reportMarkersLayerRef.current;
    const map = mapInstanceRef.current;
    if (!layer || !map) return;

    layer.clearLayers();
    const validBounds = [];

    (reports || []).forEach((report) => {
      const lat = Number(report?.location?.lat);
      const lng = Number(report?.location?.lng);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return;

      validBounds.push([lat, lng]);
      const pin = L.marker([lat, lng], {
        icon: createPinIcon(getStatusHex(report.status), '🗑️'),
      }).addTo(layer);

      const safeDesc = (report.description || '').slice(0, 90);
      pin.bindPopup(
        `<div style="min-width:170px;font-family:sans-serif">
          <strong>₹${report.paymentAmount || 0} • ${report.status || 'pending'}</strong><br/>
          <small>${report.wasteType || 'mixed'} waste</small><br/>
          <p style="margin:4px 0 0;font-size:12px">${safeDesc}</p>
        </div>`
      );
      pin.on('click', () => {
        onMarkerClickRef.current?.(report);
      });
    });

    if (validBounds.length > 0 && !selectedReport && !selectedLocation) {
      map.fitBounds(validBounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [reports, selectedReport, selectedLocation]);

  // Render/update live GPS marker & accuracy circle on map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !livePos) return;

    if (!liveMarkerRef.current) {
      liveMarkerRef.current = L.marker([livePos.lat, livePos.lng], {
        icon: createLiveGpsIcon(),
        zIndexOffset: 1000,
      }).addTo(map);
      liveMarkerRef.current.bindPopup('📡 Your Live GPS Location');
    } else {
      liveMarkerRef.current.setLatLng([livePos.lat, livePos.lng]);
    }

    if (!liveCircleRef.current) {
      liveCircleRef.current = L.circle([livePos.lat, livePos.lng], {
        radius: livePos.accuracy || 25,
        color: '#2563eb',
        fillColor: '#3b82f6',
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(map);
    } else {
      liveCircleRef.current.setLatLng([livePos.lat, livePos.lng]);
      liveCircleRef.current.setRadius(livePos.accuracy || 25);
    }

    if (followLive) {
      map.flyTo([livePos.lat, livePos.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
    }
  }, [livePos, followLive]);

  const applyManualCoordinates = (latInput, lngInput) => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setLiveError('Enter valid coordinates: Latitude (-90 to 90), Longitude (-180 to 180).');
      return;
    }
    setLiveError('');
    flyToPosition(lat, lng, 15);
    onLocationClickRef.current?.({ lat, lng });
  };

  const handleLatChange = (val) => {
    setManualLat(val);
    const lat = parseFloat(val);
    const lng = parseFloat(manualLng);
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      flyToPosition(lat, lng, 14);
      onLocationClickRef.current?.({ lat, lng });
    }
  };

  const handleLngChange = (val) => {
    setManualLng(val);
    const lat = parseFloat(manualLat);
    const lng = parseFloat(val);
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      flyToPosition(lat, lng, 14);
      onLocationClickRef.current?.({ lat, lng });
    }
  };

  const toggleLiveTracking = () => {
    if (isTracking) {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      setIsTracking(false);
      return;
    }

    if (!navigator.geolocation) {
      setLiveError('Live GPS tracking is not supported by this browser.');
      return;
    }

    setLiveError('');
    setIsTracking(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const accuracy = Math.round(position.coords.accuracy || 20);
        const updatedAt = new Date().toLocaleTimeString();

        setLivePos({ lat, lng, accuracy, updatedAt });
        if (onLocationClickRef.current) {
          setManualLat(String(lat));
          setManualLng(String(lng));
          selectedMarkerRef.current?.setLatLng([lat, lng]);
          onLocationClickRef.current({ lat, lng });
        }
      },
      (err) => {
        setLiveError(
          err.code === 1
            ? 'Location permission denied. Please allow browser location access for live tracking.'
            : 'Unable to get live GPS signal. Try using coordinates or quick city buttons.'
        );
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 4000,
        timeout: 15000,
      }
    );
  };

  return (
    <div className="map-container map-fallback">
      {/* Live Tracking & Coordinate Controls Toolbar */}
      <div className="map-toolbar">
        <div className="map-toolbar-top">
          <button
            type="button"
            onClick={toggleLiveTracking}
            className={`live-track-btn ${isTracking ? 'active' : ''}`}
          >
            <Radio size={15} className={isTracking ? 'pulse-icon' : ''} />
            <span>{isTracking ? 'Stop Live Tracking' : 'Start Live Location Tracking'}</span>
          </button>

          {isTracking && (
            <label className="follow-live-toggle">
              <input
                type="checkbox"
                checked={followLive}
                onChange={(e) => setFollowLive(e.target.checked)}
              />
              <span>Auto-follow GPS</span>
            </label>
          )}

          {livePos && (
            <span className="live-telemetry-pill">
              <Navigation size={13} />
              <span>
                {livePos.lat.toFixed(4)}, {livePos.lng.toFixed(4)} (±{livePos.accuracy}m •{' '}
                {livePos.updatedAt})
              </span>
            </span>
          )}
        </div>

        {onLocationClick && (
          <div className="map-coord-controls">
            <div className="quick-cities-row">
              {QUICK_LOCATIONS.map((loc) => (
                <button
                  key={loc.label}
                  type="button"
                  className="quick-city-btn"
                  onClick={() => {
                    setManualLat(String(loc.lat));
                    setManualLng(String(loc.lng));
                    applyManualCoordinates(loc.lat, loc.lng);
                  }}
                >
                  <MapPin size={12} />
                  <span>{loc.label}</span>
                </button>
              ))}
            </div>

            <div className="coord-input-row">
              <div className="coord-field">
                <label htmlFor="map-lat-input">Lat</label>
                <input
                  id="map-lat-input"
                  type="number"
                  step="any"
                  value={manualLat}
                  onChange={(e) => handleLatChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyManualCoordinates(manualLat, manualLng);
                    }
                  }}
                  placeholder="Latitude"
                />
              </div>
              <div className="coord-field">
                <label htmlFor="map-lng-input">Lng</label>
                <input
                  id="map-lng-input"
                  type="number"
                  step="any"
                  value={manualLng}
                  onChange={(e) => handleLngChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyManualCoordinates(manualLat, manualLng);
                    }
                  }}
                  placeholder="Longitude"
                />
              </div>
              <button
                type="button"
                className="apply-coords-btn"
                onClick={() => applyManualCoordinates(manualLat, manualLng)}
              >
                <Compass size={14} />
                <span>Move Pin</span>
              </button>
            </div>
          </div>
        )}

        {liveError && <div className="map-error-pill">{liveError}</div>}
      </div>

      {/* Real Interactive Leaflet Canvas */}
      <div className="leaflet-canvas" ref={mapElRef} />

      {onLocationClick && (
        <div className="map-helper-hint">
          💡 Tip: Click anywhere on the map, drag the pin, enter Lat/Lng coordinates, or turn on Live
          Location Tracking.
        </div>
      )}

      {/* Nearby Report Cards List with Live Distance when viewing Reports */}
      {!onLocationClick && reports?.length > 0 && (
        <div className="map-reports-strip">
          {reports.map((report) => {
            const dist =
              livePos && report.location?.lat != null && report.location?.lng != null
                ? haversineKm(livePos.lat, livePos.lng, report.location.lat, report.location.lng)
                : null;
            return (
              <div
                key={report._id}
                onClick={() => onMarkerClick?.(report)}
                className={`map-report-chip ${selectedReport?._id === report._id ? 'selected' : ''}`}
              >
                <strong>{report.location?.address || 'Waste Location'}</strong>
                <span>
                  ₹{report.paymentAmount} • {report.status}
                  {dist !== null ? ` • ${dist.toFixed(1)} km away` : ''}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const Map = ({ reports, onMarkerClick, selectedReport, selectedLocation, onLocationClick }) => {
  const { isLoaded, hasValidKey, onLoad, onUnmount } = useGoogleMaps() || {};
  const [center, setCenter] = useState(defaultCenter);
  const [zoom, setZoom] = useState(5);
  const [infoWindowOpen, setInfoWindowOpen] = useState(null);

  useEffect(() => {
    if (selectedLocation?.lat != null && selectedLocation?.lng != null) {
      setCenter({ lat: Number(selectedLocation.lat), lng: Number(selectedLocation.lng) });
      setZoom(15);
    }
  }, [selectedLocation]);

  useEffect(() => {
    if (selectedReport?.location) {
      setCenter({
        lat: selectedReport.location.lat,
        lng: selectedReport.location.lng,
      });
      setZoom(15);
    }
  }, [selectedReport]);

  if (!hasValidKey) {
    return (
      <LeafletInteractiveMap
        reports={reports}
        onMarkerClick={onMarkerClick}
        selectedReport={selectedReport}
        selectedLocation={selectedLocation}
        onLocationClick={onLocationClick}
      />
    );
  }

  const handleMarkerClick = (report) => {
    setInfoWindowOpen(report);
    if (onMarkerClick) {
      onMarkerClick(report);
    }
  };

  const handleMapClick = (event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    if (onLocationClick) {
      onLocationClick({ lat, lng });
    }
  };

  if (!isLoaded) return <MapSkeleton />;

  return (
    <div className="map-container">
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={zoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={handleMapClick}
        options={{
          zoomControl: true,
          streetViewControl: true,
          mapTypeControl: true,
          fullscreenControl: true,
        }}
      >
        {selectedLocation && (
          <Marker position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }} />
        )}

        {reports &&
          reports.map((report) => (
            <Marker
              key={report._id}
              position={{
                lat: report.location.lat,
                lng: report.location.lng,
              }}
              onClick={() => handleMarkerClick(report)}
            />
          ))}

        {infoWindowOpen && (
          <InfoWindow
            position={{
              lat: infoWindowOpen.location.lat,
              lng: infoWindowOpen.location.lng,
            }}
            onCloseClick={() => setInfoWindowOpen(null)}
          >
            <div className="info-window">
              <h4>Waste Report</h4>
              <p><strong>Status:</strong> {infoWindowOpen.status}</p>
              <p><strong>Reward:</strong> ₹{infoWindowOpen.paymentAmount}</p>
              <p><strong>Type:</strong> {infoWindowOpen.wasteType}</p>
              <p>{infoWindowOpen.description.substring(0, 100)}...</p>
              {infoWindowOpen.imageUrl && (
                <img src={infoWindowOpen.imageUrl} alt="Waste" className="info-window-image" />
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </div>
  );
};

export default Map;
