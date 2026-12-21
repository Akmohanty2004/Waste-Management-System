import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { Radio, Navigation, MapPin, RefreshCw, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { useUpdateCleanerLiveLocationMutation } from '../hooks/useWasteQueries';

const toRad = (deg) => (deg * Math.PI) / 180;

export const calcDistanceKm = (a, b) => {
  if (!a || !b || a.lat == null || a.lng == null || b.lat == null || b.lng == null) {
    return null;
  }
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const createTrackerPin = (bgHex, emoji, pulse = false) =>
  L.divIcon({
    className: 'custom-leaflet-marker',
    html: `<div style="position:relative;width:36px;height:36px;border-radius:50%;background:${bgHex};border:3px solid #fff;box-shadow:0 6px 16px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;font-size:16px;${
      pulse ? 'animation:pulseLive 1.5s infinite;' : ''
    }">${emoji}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

const formatAgo = (dateInput) => {
  if (!dateInput) return 'Not yet shared';
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(dateInput).getTime()) / 1000));
  if (diffSec < 10) return 'Updated just now';
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  return `Updated ${Math.round(diffSec / 60)}m ago`;
};

export const LiveCleanerTrackerMap = ({ report, onManualRefresh }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const wasteMarkerRef = useRef(null);
  const cleanerMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const [refreshing, setRefreshing] = useState(false);

  const wasteLat = Number(report?.location?.lat);
  const wasteLng = Number(report?.location?.lng);
  const cleanerLat = report?.cleanerLocation?.lat != null ? Number(report.cleanerLocation.lat) : null;
  const cleanerLng = report?.cleanerLocation?.lng != null ? Number(report.cleanerLocation.lng) : null;
  const hasWaste = Number.isFinite(wasteLat) && Number.isFinite(wasteLng);
  const hasCleaner = Number.isFinite(cleanerLat) && Number.isFinite(cleanerLng);

  const distanceKm =
    hasWaste && hasCleaner
      ? calcDistanceKm({ lat: wasteLat, lng: wasteLng }, { lat: cleanerLat, lng: cleanerLng })
      : null;

  useEffect(() => {
    if (!mapContainerRef.current || !hasWaste) return;

    const map = L.map(mapContainerRef.current, {
      center: [wasteLat, wasteLng],
      zoom: 14,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      wasteMarkerRef.current = null;
      cleanerMarkerRef.current = null;
      routeLineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasWaste]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !hasWaste) return;

    if (!wasteMarkerRef.current) {
      wasteMarkerRef.current = L.marker([wasteLat, wasteLng], {
        icon: createTrackerPin('#10b981', '🗑️'),
      })
        .addTo(map)
        .bindPopup('🗑️ Waste Cleanup Spot');
    } else {
      wasteMarkerRef.current.setLatLng([wasteLat, wasteLng]);
    }

    if (hasCleaner) {
      if (!cleanerMarkerRef.current) {
        cleanerMarkerRef.current = L.marker([cleanerLat, cleanerLng], {
          icon: createTrackerPin('#2563eb', '🚛', true),
          zIndexOffset: 900,
        })
          .addTo(map)
          .bindPopup(`🚛 ${report?.acceptedBy?.name || 'Cleaner'} (Live GPS)`);
      } else {
        cleanerMarkerRef.current.setLatLng([cleanerLat, cleanerLng]);
      }

      if (!routeLineRef.current) {
        routeLineRef.current = L.polyline(
          [
            [cleanerLat, cleanerLng],
            [wasteLat, wasteLng],
          ],
          { color: '#0ea5e9', weight: 3, dashArray: '6, 8', opacity: 0.85 }
        ).addTo(map);
      } else {
        routeLineRef.current.setLatLngs([
          [cleanerLat, cleanerLng],
          [wasteLat, wasteLng],
        ]);
      }

      const bounds = L.latLngBounds([
        [wasteLat, wasteLng],
        [cleanerLat, cleanerLng],
      ]);
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
    } else {
      map.setView([wasteLat, wasteLng], 14);
    }
  }, [hasWaste, hasCleaner, wasteLat, wasteLng, cleanerLat, cleanerLng, report?.acceptedBy?.name]);

  const handleSync = async () => {
    if (!onManualRefresh) return;
    setRefreshing(true);
    try {
      await onManualRefresh();
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  return (
    <div className="mt-3 rounded-2xl border border-emerald-300/25 bg-[#05140e]/90 p-3.5 shadow-inner">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500 text-emerald-950 shadow-sm">
            <Radio size={15} className="animate-pulse" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-emerald-50">
              Live Cleaner Tracker • {report?.acceptedBy?.name || 'Assigned Cleaner'}
            </p>
            <p className="text-[11px] font-medium text-emerald-200/70 flex items-center gap-1">
              <Clock size={11} />
              <span>{formatAgo(report?.cleanerLocation?.updatedAt)}</span>
              {distanceKm != null && (
                <span className="ml-1 font-extrabold text-amber-300">
                  • {distanceKm.toFixed(2)} km away
                </span>
              )}
            </p>
          </div>
        </div>

        {onManualRefresh && (
          <button
            type="button"
            onClick={handleSync}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/30 bg-[#0b231a] px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/60 transition disabled:opacity-60"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            <span>{refreshing ? 'Syncing...' : 'Refresh GPS'}</span>
          </button>
        )}
      </div>

      {hasCleaner ? (
        <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span className="rounded-full bg-teal-500/20 px-2.5 py-0.5 text-teal-200 border border-teal-400/35">
            🚛 Cleaner: {cleanerLat.toFixed(5)}, {cleanerLng.toFixed(5)}
          </span>
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-emerald-200 border border-emerald-400/35">
            🗑️ Waste Spot: {wasteLat.toFixed(5)}, {wasteLng.toFixed(5)}
          </span>
        </div>
      ) : (
        <p className="mb-2 rounded-xl bg-amber-950/60 border border-amber-400/35 px-3 py-1.5 text-[11px] font-semibold text-amber-200">
          Waiting for {report?.acceptedBy?.name || 'the cleaner'} to share live GPS coordinates (auto-refreshing every 5s).
        </p>
      )}

      {hasWaste && (
        <div
          ref={mapContainerRef}
          className="h-52 w-full overflow-hidden rounded-xl border border-emerald-300/25 shadow-inner"
        />
      )}
    </div>
  );
};

export const CleanerLiveBroadcaster = ({ activeJobsCount = 0 }) => {
  const [sharing, setSharing] = useState(false);
  const [lastCoords, setLastCoords] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [singleSending, setSingleSending] = useState(false);
  const watchIdRef = useRef(null);
  const lastSentAtRef = useRef(0);
  const liveMutation = useUpdateCleanerLiveLocationMutation();

  const stopSharing = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharing(false);
  };

  useEffect(() => () => stopSharing(), []);

  const pushPosition = async (coords) => {
    setLastCoords(coords);
    try {
      await liveMutation.mutateAsync(coords);
      setStatusMsg(
        `Broadcasting live GPS (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}) to reporter`
      );
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Unable to sync live location');
    }
  };

  const toggleLiveSharing = () => {
    if (sharing) {
      stopSharing();
      setStatusMsg('Live cleaner location paused');
      return;
    }

    if (!navigator.geolocation) {
      setStatusMsg('Browser geolocation is unavailable.');
      return;
    }

    setSharing(true);
    setStatusMsg('Starting live GPS stream for reporter...');

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
        };
        setLastCoords(coords);

        if (now - lastSentAtRef.current >= 4000) {
          lastSentAtRef.current = now;
          pushPosition(coords);
        }
      },
      (err) => {
        setSharing(false);
        setStatusMsg(
          err?.code === 1
            ? 'Location permission denied. Allow GPS permission to broadcast live tracking.'
            : 'Unable to acquire continuous GPS signal.'
        );
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 12000 }
    );
  };

  const sendSingleCheckIn = () => {
    setSingleSending(true);
    if (!navigator.geolocation) {
      setSingleSending(false);
      setStatusMsg('Geolocation unavailable in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        await pushPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
        });
        setSingleSending(false);
      },
      () => {
        setSingleSending(false);
        setStatusMsg('Enable browser location permission to send live GPS check-in.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="brushed-metal-surface rounded-3xl border border-emerald-300/25 p-4 backdrop-blur-2xl shadow-metal"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/45 shadow-metal-glow ${
              sharing
                ? 'bg-gradient-to-br from-emerald-300 to-emerald-600 text-emerald-950'
                : 'bg-gradient-to-br from-teal-300 to-emerald-600 text-emerald-950'
            }`}
          >
            <Navigation size={20} className={sharing ? 'animate-pulse' : ''} />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-emerald-50">
              Cleaner Live GPS Telemetry ({activeJobsCount} active job{activeJobsCount === 1 ? '' : 's'})
            </h4>
            <p className="text-xs font-medium text-emerald-200/75">
              Share your live location so reporters can track your arrival on their Live Cleaner Tracker map.
            </p>
            {lastCoords && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                <CheckCircle2 size={12} />
                <span>
                  Current GPS: {lastCoords.lat.toFixed(5)}, {lastCoords.lng.toFixed(5)}
                </span>
              </p>
            )}
            {statusMsg && (
              <p className="mt-0.5 text-[11px] font-semibold text-teal-300">{statusMsg}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleLiveSharing}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold border shadow-md transition ${
              sharing
                ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white border-red-300/40 hover:brightness-110'
                : 'bg-gradient-to-r from-emerald-400 to-emerald-600 text-emerald-950 border-emerald-200/50 hover:-translate-y-0.5'
            }`}
          >
            <Radio size={14} className={sharing ? 'animate-pulse' : ''} />
            <span>{sharing ? 'Stop Sharing GPS' : 'Share Live GPS'}</span>
          </button>

          <button
            type="button"
            onClick={sendSingleCheckIn}
            disabled={singleSending || liveMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-300/30 bg-[#05140e] px-3.5 py-2.5 text-xs font-bold text-emerald-200 shadow-inner hover:bg-emerald-900/50 transition disabled:opacity-65"
          >
            {singleSending || liveMutation.isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Sending GPS...</span>
              </>
            ) : (
              <>
                <MapPin size={14} />
                <span>Check-in GPS</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
