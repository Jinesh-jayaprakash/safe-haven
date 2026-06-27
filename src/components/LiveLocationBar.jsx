import { useLocation } from '../context/LocationContext';

export default function LiveLocationBar({ compact = false }) {
  const {
    position,
    isLive,
    loading,
    error,
    accuracy,
    enableLiveLocation,
    disableLiveLocation,
    persistLive,
  } = useLocation();

  const handleToggle = async () => {
    if (isLive) {
      persistLive(false);
      disableLiveLocation();
    } else {
      try {
        await enableLiveLocation();
        persistLive(true);
      } catch {
        /* error state shown below */
      }
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        className={`live-location-pill ${isLive ? 'active' : ''}`}
        onClick={handleToggle}
        disabled={loading}
      >
        <span className="live-dot" />
        {loading ? 'Locating…' : isLive ? 'Live Location On' : 'Use Live Location'}
      </button>
    );
  }

  return (
    <div className={`live-location-bar ${isLive ? 'is-active' : ''}`}>
      <div className="live-location-info">
        <div className="live-location-title">
          <span className={`live-dot ${isLive ? 'pulsing' : ''}`} />
          {isLive ? 'Live Location Active' : 'Live Location'}
        </div>
        <p className="live-location-desc">
          {isLive
            ? `Tracking your position for maps & emergency alerts${accuracy ? ` (±${Math.round(accuracy)}m)` : ''}`
            : 'Enable live location so safe places, maps, and emergency alerts use your real-time position.'}
        </p>
        {isLive && (
          <p className="live-location-coords">
            📍 {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
          </p>
        )}
        {error && <p className="live-location-error">{error}</p>}
      </div>
      <button
        type="button"
        className={`btn ${isLive ? 'btn-outline' : 'btn-primary'} live-location-btn`}
        onClick={handleToggle}
        disabled={loading}
      >
        {loading ? '⏳ Locating…' : isLive ? 'Turn Off' : '📍 Use Live Location'}
      </button>
    </div>
  );
}
