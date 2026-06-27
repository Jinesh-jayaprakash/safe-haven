import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

const LocationContext = createContext(null);

const DEFAULT_POSITION = { lat: 28.6139, lng: 77.2090 };

export function LocationProvider({ children }) {
  const [position, setPosition] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const watchIdRef = useRef(null);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsLive(false);
  }, []);

  const enableLiveLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Your browser does not support live location.');
      return Promise.reject(new Error('Geolocation not supported'));
    }

    setLoading(true);
    setError(null);

    return new Promise((resolve, reject) => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }

      let settled = false;

      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          setPosition({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setAccuracy(pos.coords.accuracy);
          setIsLive(true);
          setLoading(false);
          setError(null);
          if (!settled) {
            settled = true;
            resolve({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            });
          }
        },
        (err) => {
          const messages = {
            1: 'Location permission denied. Please allow location access in your browser settings.',
            2: 'Location unavailable. Check your device GPS settings.',
            3: 'Location request timed out. Please try again.',
          };
          const msg = messages[err.code] || err.message;
          setError(msg);
          setLoading(false);
          setIsLive(false);
          if (!settled) {
            settled = true;
            reject(new Error(msg));
          }
        },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 }
      );
    });
  }, []);

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      return Promise.reject(new Error('Geolocation not supported'));
    }
    setLoading(true);
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(loc);
          setAccuracy(pos.coords.accuracy);
          setLoading(false);
          resolve(loc);
        },
        (err) => {
          setLoading(false);
          reject(err);
        },
        { enableHighAccuracy: true, timeout: 15000 }
      );
    });
  }, []);

  const getMapsUrl = useCallback(() => {
    const p = position || DEFAULT_POSITION;
    return `https://maps.google.com/?q=${p.lat},${p.lng}`;
  }, [position]);

  const coords = position || DEFAULT_POSITION;

  useEffect(() => {
    const saved = localStorage.getItem('safeHavenLiveLocation');
    if (saved === 'true') {
      enableLiveLocation().catch(() => {});
    }
    return () => stopWatching();
  }, [enableLiveLocation, stopWatching]);

  const persistLive = useCallback((enabled) => {
    localStorage.setItem('safeHavenLiveLocation', enabled ? 'true' : 'false');
    if (enabled) {
      enableLiveLocation().catch(() => {});
    } else {
      stopWatching();
    }
  }, [enableLiveLocation, stopWatching]);

  return (
    <LocationContext.Provider
      value={{
        position: coords,
        rawPosition: position,
        isLive,
        loading,
        error,
        accuracy,
        enableLiveLocation,
        disableLiveLocation: () => persistLive(false),
        persistLive,
        getCurrentLocation,
        getMapsUrl,
        stopWatching,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export const useLocation = () => {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used within LocationProvider');
  return ctx;
};
