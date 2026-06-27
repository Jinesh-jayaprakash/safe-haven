import { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { useLocation } from '../context/LocationContext';
import LiveLocationBar from './LiveLocationBar';

export default function EmergencyAlert() {
  const { user, trustedContacts, saveContacts } = useUser();
  const { position, isLive, getMapsUrl, enableLiveLocation, getCurrentLocation } = useLocation();
  const [contacts, setContacts] = useState(
    trustedContacts.length ? trustedContacts : [
      { name: '', phone: '' },
      { name: '', phone: '' },
      { name: '', phone: '' },
      { name: '', phone: '' },
    ]
  );
  const [alertSent, setAlertSent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [videoBlob, setVideoBlob] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [toast, setToast] = useState(null);
  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const updateContact = (index, field, value) => {
    const updated = [...contacts];
    updated[index] = { ...updated[index], [field]: value };
    setContacts(updated);
  };

  const saveContactList = () => {
    saveContacts(contacts.filter((c) => c.name && c.phone));
    showToast('Trusted contacts saved!', 'success');
  };

  const resolveLocation = async () => {
    if (isLive && position) {
      return {
        lat: position.lat,
        lng: position.lng,
        mapsUrl: getMapsUrl(),
      };
    }
    try {
      const loc = await getCurrentLocation();
      return {
        lat: loc.lat,
        lng: loc.lng,
        mapsUrl: `https://maps.google.com/?q=${loc.lat},${loc.lng}`,
      };
    } catch {
      return null;
    }
  };

  const sendAlert = async () => {
    const validContacts = contacts.filter((c) => c.name && c.phone);
    if (validContacts.length === 0) {
      showToast('Please add at least one trusted contact first!', 'error');
      return;
    }

    if (!isLive) {
      try {
        await enableLiveLocation();
      } catch {
        /* fall through to one-time location */
      }
    }

    const loc = await resolveLocation();
    const message = `🚨 EMERGENCY ALERT from ${user?.name || 'a child'}!\n\nI am in an emergency situation and need help immediately!\n\n📍 Live Location: ${loc ? loc.mapsUrl : 'Location unavailable'}\n\nPlease contact me or authorities right away.`;

    validContacts.forEach((contact) => {
      const smsUrl = `sms:${contact.phone}?body=${encodeURIComponent(message)}`;
      console.log(`Alert to ${contact.name} (${contact.phone}):`, message);

      if (navigator.share) {
        navigator.share({ title: 'Emergency Alert', text: message, url: loc?.mapsUrl }).catch(() => {});
      }
    });

    saveContacts(validContacts);
    setAlertSent(true);
    showToast(`Alert sent to ${validContacts.length} trusted contact(s)!`, 'success');

    validContacts.forEach((contact, i) => {
      setTimeout(() => {
        window.open(`sms:${contact.phone}?body=${encodeURIComponent(message)}`, '_blank');
      }, i * 500);
    });
  };

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setRecording(true);
      chunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setVideoBlob(blob);
        setVideoUrl(URL.createObjectURL(blob));
      };
      recorder.start();
      showToast('Video recording started', 'info');
    } catch {
      showToast('Camera access denied. Please allow camera permission.', 'error');
    }
  };

  const stopVideo = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    setRecording(false);
    showToast('Video recorded! You can now send it.', 'success');
  };

  const sendVideo = async () => {
    if (!videoBlob) {
      showToast('No video recorded yet!', 'error');
      return;
    }
    const validContacts = contacts.filter((c) => c.name && c.phone);
    if (validContacts.length === 0) {
      showToast('Add trusted contacts first!', 'error');
      return;
    }

    if (!isLive) {
      try {
        await enableLiveLocation();
      } catch {
        /* fall through to one-time location */
      }
    }

    const loc = await resolveLocation();
    const message = `🚨 EMERGENCY VIDEO from ${user?.name || 'a child'}!\n\nI recorded this video because I need help.\n📍 Location: ${loc ? loc.mapsUrl : 'Unavailable'}`;

    if (navigator.share && navigator.canShare?.({ files: [new File([videoBlob], 'emergency.webm', { type: 'video/webm' })] })) {
      const file = new File([videoBlob], 'emergency.webm', { type: 'video/webm' });
      await navigator.share({ title: 'Emergency Video', text: message, files: [file] });
      showToast('Video shared with contacts!', 'success');
    } else {
      validContacts.forEach((contact) => {
        window.open(`sms:${contact.phone}?body=${encodeURIComponent(message)}`, '_blank');
      });
      showToast('Video alert message sent! (Share video file manually if needed)', 'success');
    }
  };

  return (
    <div>
      <LiveLocationBar />

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3>👥 Trusted Emergency Contacts (up to 4)</h3>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem', fontSize: '0.9rem' }}>
          Add names and phone numbers of people you trust. They will receive your emergency alert with live location.
        </p>
        {contacts.map((c, i) => (
          <div key={i} className="contact-item">
            <span style={{ color: 'var(--text-muted)', width: 20 }}>{i + 1}.</span>
            <input
              placeholder="Name"
              value={c.name}
              onChange={(e) => updateContact(i, 'name', e.target.value)}
            />
            <input
              placeholder="Phone number"
              value={c.phone}
              onChange={(e) => updateContact(i, 'phone', e.target.value)}
            />
          </div>
        ))}
        <button className="btn btn-outline" onClick={saveContactList} style={{ marginTop: '0.5rem' }}>
          Save Contacts
        </button>
      </div>

      <div className="card emergency-panel">
        <h2 style={{ color: 'var(--danger)' }}>Emergency Alert</h2>
        <p style={{ color: 'var(--text-muted)' }}>
          Press the button below to instantly alert your trusted contacts with your live location.
        </p>
        <button
          className={`alert-btn alert-pulse ${alertSent ? '' : ''}`}
          onClick={sendAlert}
        >
          🚨 ALERT
        </button>
        {alertSent && (
          <p style={{ color: 'var(--success)', fontWeight: 600 }}>
            ✅ Alert sent! Your trusted contacts have been notified with your location.
          </p>
        )}
        {position && (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            📍 {isLive ? 'Live' : 'Current'} location: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
          </p>
        )}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3>📹 Emergency Video Recording</h3>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem', fontSize: '0.9rem' }}>
          Record a video during emergency and send it to your trusted contacts.
        </p>

        <video ref={videoRef} className="video-preview" muted playsInline style={{ display: recording ? 'block' : 'none' }} />
        {videoUrl && !recording && (
          <video src={videoUrl} className="video-preview" controls />
        )}

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {!recording ? (
            <button className="btn btn-danger" onClick={startVideo}>
              🎥 Start Video
            </button>
          ) : (
            <button className="btn btn-outline" onClick={stopVideo}>
              ⏹️ Stop Recording
            </button>
          )}
          {videoBlob && (
            <button className="btn btn-primary" onClick={sendVideo}>
              📤 Send Video to Contacts
            </button>
          )}
        </div>
      </div>

      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
