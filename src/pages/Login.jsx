import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useLocation } from '../context/LocationContext';
import { signInWithGoogle, getGoogleClientId } from '../utils/googleAuth';
import LiveLocationBar from '../components/LiveLocationBar';

export default function Login() {
  const { login } = useUser();
  const { persistLive, isLive } = useLocation();
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    address1: '',
    address2: '',
    age: '',
    gender: '',
    photo: null,
    photoPreview: null,
    email: '',
  });
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const [googleAccount, setGoogleAccount] = useState(null);
  const [enableLocationOnLogin, setEnableLocationOnLogin] = useState(false);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      update('photo', reader.result);
      update('photoPreview', reader.result);
    };
    reader.readAsDataURL(file);
  };

  const finishLogin = async (userData) => {
    if (enableLocationOnLogin) {
      persistLive(true);
    }
    login(userData);
    navigate('/dashboard');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.address1 || !form.age || !form.gender) {
      alert('Please fill in all required fields.');
      return;
    }
    await finishLogin({
      name: form.name,
      address1: form.address1,
      address2: form.address2,
      age: form.age,
      gender: form.gender,
      photo: form.photo,
      email: form.email,
      loginMethod: googleAccount ? 'google' : 'form',
      googleId: googleAccount?.googleId,
    });
  };

  const handleGoogleLogin = async () => {
    setGoogleError('');
    setGoogleLoading(true);
    try {
      const profile = await signInWithGoogle();
      setGoogleAccount(profile);
      setForm((f) => ({
        ...f,
        name: profile.name,
        email: profile.email,
        photo: profile.photo,
        photoPreview: profile.photo,
      }));
    } catch (err) {
      setGoogleError(err.message || 'Google sign-in was cancelled or failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const hasGoogleClient = Boolean(getGoogleClientId());

  return (
    <div className="login-page">
      <div className="login-page-bg" aria-hidden="true" />
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">🛡️</div>
          <h1>Safe Haven</h1>
          <p>Your trusted space for protection, support & courage</p>
        </div>

        {googleAccount && (
          <div className="google-account-badge">
            <img src={googleAccount.photo} alt="" className="google-avatar" />
            <div>
              <strong>{googleAccount.name}</strong>
              <span>{googleAccount.email}</span>
            </div>
            <span className="google-check">✓</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group photo-upload">
            {form.photoPreview ? (
              <img src={form.photoPreview} alt="Profile" className="photo-preview" />
            ) : (
              <div className="photo-placeholder">📷</div>
            )}
            <button type="button" className="btn btn-outline" onClick={() => fileRef.current?.click()}>
              Upload Passport Photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto} />
          </div>

          <div className="form-group">
            <label>Full Name *</label>
            <input
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="form-group">
            <label>Home Address (Line 1) *</label>
            <input
              value={form.address1}
              onChange={(e) => update('address1', e.target.value)}
              placeholder="Street, area, city"
              required
            />
          </div>

          <div className="form-group">
            <label>Home Address (Line 2)</label>
            <input
              value={form.address2}
              onChange={(e) => update('address2', e.target.value)}
              placeholder="Landmark, pin code, state"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                min="5"
                max="18"
                value={form.age}
                onChange={(e) => update('age', e.target.value)}
                placeholder="Your age"
                required
              />
            </div>

            <div className="form-group">
              <label>Gender *</label>
              <div className="gender-options">
                {['Male', 'Female'].map((g) => (
                  <div
                    key={g}
                    className={`gender-option ${form.gender === g ? 'selected' : ''}`}
                    onClick={() => update('gender', g)}
                  >
                    {g === 'Male' ? '👦' : '👧'} {g}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <label className="location-checkbox">
            <input
              type="checkbox"
              checked={enableLocationOnLogin || isLive}
              onChange={(e) => setEnableLocationOnLogin(e.target.checked)}
            />
            <span>
              <strong>Enable Live Location</strong>
              <small>For safe-place maps and emergency alerts</small>
            </span>
          </label>

          <button type="submit" className="btn btn-primary btn-block">
            Enter Safe Haven
          </button>
        </form>

        <div className="divider">or continue with</div>

        <button
          type="button"
          className="btn btn-google"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
        >
          {googleLoading ? (
            <span className="google-loading">Opening account picker…</span>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </>
          )}
        </button>

        {googleError && <p className="google-error">{googleError}</p>}

        {!hasGoogleClient && (
          <p className="google-setup-hint">
            To enable Google account selection, add your Client ID to <code>.env</code> — see <code>.env.example</code>.
          </p>
        )}

        <div className="login-location-preview">
          <LiveLocationBar />
        </div>
      </div>
    </div>
  );
}
