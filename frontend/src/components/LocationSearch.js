import React, { useState } from 'react';
import usePlacesAutocomplete, { getGeocode, getLatLng } from 'use-places-autocomplete';
import { useGoogleMaps } from '../contexts/GoogleMapsContext';
import './LocationSearch.css';

const GooglePlacesSearch = ({ onLocationSelect, placeholder }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);

  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: 'in' },
      types: ['geocode', 'establishment']
    },
    debounce: 300,
  });

  const handleInput = (e) => {
    setValue(e.target.value);
  };

  const handleSelect = async (address) => {
    setValue(address, false);
    clearSuggestions();

    try {
      const results = await getGeocode({ address });
      const { lat, lng } = await getLatLng(results[0]);
      const formattedAddress = results[0].formatted_address;

      const locationData = {
        lat,
        lng,
        address: formattedAddress,
        placeId: results[0].place_id
      };

      setSelectedLocation(locationData);
      onLocationSelect(locationData);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        try {
          const response = await fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.REACT_APP_GOOGLE_MAPS_API_KEY}`
          );
          const geoData = await response.json();
          const address = geoData.results?.[0]?.formatted_address || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

          const locationData = { lat, lng, address };
          setSelectedLocation(locationData);
          setValue(address, false);
          onLocationSelect(locationData);
        } catch (error) {
          console.error('Error getting address:', error);
          const locationData = { lat, lng, address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
          setSelectedLocation(locationData);
          onLocationSelect(locationData);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Error getting your location. Please allow location access.');
      }
    );
  };

  return (
    <div className="location-search">
      <div className="search-container">
        <input
          value={value}
          onChange={handleInput}
          disabled={!ready}
          placeholder={placeholder}
          className="location-input"
        />
        <button
          onClick={getCurrentLocation}
          className="current-location-btn"
          type="button"
          title="Use my current location"
        >
          📍
        </button>
      </div>

      {status === 'OK' && (
        <ul className="suggestions-list">
          {data.map((suggestion) => (
            <li
              key={suggestion.place_id}
              onClick={() => handleSelect(suggestion.description)}
              className="suggestion-item"
            >
              <span className="suggestion-icon">📍</span>
              {suggestion.description}
            </li>
          ))}
        </ul>
      )}

      {selectedLocation && (
        <div className="selected-location">
          <strong>Selected Location:</strong>
          <p>{selectedLocation.address}</p>
          <small>Lat: {selectedLocation.lat.toFixed(6)}, Lng: {selectedLocation.lng.toFixed(6)}</small>
        </div>
      )}
    </div>
  );
};

const FallbackLocationSearch = ({ onLocationSelect, placeholder }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searching, setSearching] = useState(false);

  const searchAddress = async () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const coordMatch = trimmed.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lng = parseFloat(coordMatch[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        setSearching(true);
        let address = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const geoData = await response.json();
          if (geoData?.display_name) {
            address = geoData.display_name;
          }
        } catch {
          // Keep coordinate label
        } finally {
          setSearching(false);
        }
        const loc = { lat, lng, address };
        setSuggestions([]);
        setSelectedLocation(loc);
        onLocationSelect(loc);
        return;
      }
    }

    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=${encodeURIComponent(trimmed)}`
      );
      const results = await response.json();
      if (Array.isArray(results) && results.length > 0) {
        setSuggestions(results);
      } else {
        setSuggestions([]);
        const fallbackLoc = {
          lat: 20.5937,
          lng: 78.9629,
          address: trimmed
        };
        setSelectedLocation(fallbackLoc);
        onLocationSelect(fallbackLoc);
      }
    } catch {
      const fallbackLoc = {
        lat: 20.5937,
        lng: 78.9629,
        address: trimmed
      };
      setSelectedLocation(fallbackLoc);
      onLocationSelect(fallbackLoc);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSuggestion = (item) => {
    const locationData = {
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      address: item.display_name
    };
    setQuery(item.display_name);
    setSuggestions([]);
    setSelectedLocation(locationData);
    onLocationSelect(locationData);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        let address = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          const geoData = await response.json();
          if (geoData?.display_name) {
            address = geoData.display_name;
          }
        } catch {
          // Keep coordinate string fallback
        }

        const locationData = { lat, lng, address };
        setSelectedLocation(locationData);
        setQuery(address);
        onLocationSelect(locationData);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('Error getting your location. Please allow location access or search an address.');
      }
    );
  };

  return (
    <div className="location-search">
      <div className="search-container">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value.trim()) setSuggestions([]);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              searchAddress();
            }
          }}
          placeholder={placeholder}
          className="location-input"
        />
        <button
          onClick={searchAddress}
          className="current-location-btn"
          type="button"
          disabled={searching}
          title="Search location"
        >
          {searching ? '...' : '🔍'}
        </button>
        <button
          onClick={getCurrentLocation}
          className="current-location-btn"
          type="button"
          title="Use my current location"
        >
          📍
        </button>
      </div>

      {suggestions.length > 0 && (
        <ul className="suggestions-list">
          {suggestions.map((item) => (
            <li
              key={item.place_id}
              onClick={() => handleSelectSuggestion(item)}
              className="suggestion-item"
            >
              <span className="suggestion-icon">📍</span>
              {item.display_name}
            </li>
          ))}
        </ul>
      )}

      {selectedLocation && (
        <div className="selected-location">
          <strong>Selected Location:</strong>
          <p>{selectedLocation.address}</p>
          <small>Lat: {selectedLocation.lat.toFixed(6)}, Lng: {selectedLocation.lng.toFixed(6)}</small>
        </div>
      )}
    </div>
  );
};

const LocationSearch = ({ onLocationSelect, placeholder = 'Search location...' }) => {
  const { isLoaded, hasValidKey } = useGoogleMaps() || {};

  if (hasValidKey && isLoaded) {
    return <GooglePlacesSearch onLocationSelect={onLocationSelect} placeholder={placeholder} />;
  }

  return <FallbackLocationSearch onLocationSelect={onLocationSelect} placeholder={placeholder} />;
};

export default LocationSearch;
