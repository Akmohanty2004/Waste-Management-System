import React, { createContext, useContext, useState, useEffect } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';

const GoogleMapsContext = createContext();

const libraries = ['places', 'geometry'];

export const useGoogleMaps = () => useContext(GoogleMapsContext);

const rawKey = (process.env.REACT_APP_GOOGLE_MAPS_API_KEY || '').trim();
const hasConfiguredKey = Boolean(
  rawKey &&
  rawKey !== 'YOUR_API_KEY_HERE' &&
  rawKey !== 'YOUR_API_KEY'
);

export const GoogleMapsProvider = ({ children }) => {
  const [map, setMap] = useState(null);
  const [directionsService, setDirectionsService] = useState(null);
  const [directionsRenderer, setDirectionsRenderer] = useState(null);
  const [authFailed, setAuthFailed] = useState(false);

  useEffect(() => {
    const prevHandler = window.gm_authFailure;
    window.gm_authFailure = () => {
      setAuthFailed(true);
      if (typeof prevHandler === 'function') prevHandler();
    };
    return () => {
      window.gm_authFailure = prevHandler;
    };
  }, []);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: hasConfiguredKey ? rawKey : '',
    libraries: libraries
  });

  const hasValidKey = hasConfiguredKey && !authFailed && !loadError;

  const onLoad = (mapInstance) => {
    setMap(mapInstance);
    if (window.google?.maps) {
      setDirectionsService(new window.google.maps.DirectionsService());
      setDirectionsRenderer(new window.google.maps.DirectionsRenderer());
    }
  };

  const onUnmount = () => {
    setMap(null);
  };

  const value = {
    isLoaded: hasValidKey && isLoaded,
    loadError: loadError || authFailed,
    hasValidKey,
    map,
    directionsService,
    directionsRenderer,
    onLoad,
    onUnmount
  };

  return (
    <GoogleMapsContext.Provider value={value}>
      {children}
    </GoogleMapsContext.Provider>
  );
};
