import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import LiveLocationBar from './LiveLocationBar';

const SECTIONS = [
  { id: 'home', label: '🏠 Home' },
  { id: 'map', label: '🗺️ Safe Places' },
  { id: 'touches', label: '✋ Touch Safety' },
  { id: 'emergency', label: '🚨 Emergency' },
  { id: 'voice', label: '🎤 Voice' },
  { id: 'chat', label: '💬 Chat Support' },
  { id: 'game', label: '🎮 Refresh Game' },
  { id: 'helplines', label: '📞 Helplines' },
];

export default function Navbar({ activeSection, onNavigate }) {
  const { user, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">🛡️ Safe Haven</div>
        <div className="navbar-links">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`nav-link ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => onNavigate(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="navbar-actions">
          <LiveLocationBar compact />
          {user?.photo && (
            <img src={user.photo} alt="" className="navbar-avatar" />
          )}
          <span className="navbar-username">{user?.name}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export { SECTIONS };
