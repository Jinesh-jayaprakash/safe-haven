import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import SafetyMap from '../components/SafetyMap';
import TouchEducation from '../components/TouchEducation';
import EmergencyAlert from '../components/EmergencyAlert';
import VoiceMessage from '../components/VoiceMessage';
import Chatbot from '../components/Chatbot';
import ConnectGame from '../components/ConnectGame';
import Helplines from '../components/Helplines';
import { QUOTES } from '../data/helplines';
import { useUser } from '../context/UserContext';

const SECTION_TITLES = {
  home: { title: 'Welcome to Safe Haven', desc: 'Your trusted companion for safety, support, and courage.' },
  map: { title: 'Safe Places Map', desc: 'Find nearby temples, churches, and police stations — safe zones you can go to.' },
  touches: { title: 'Good Touch / Bad Touch', desc: 'Learn to recognize safe and unsafe touches with clear actions to take.' },
  emergency: { title: 'Emergency Center', desc: 'Alert trusted contacts, share your live location, and record emergency video.' },
  voice: { title: 'Voice Messages', desc: 'Speak your feelings safely with voice-enabled support messages.' },
  chat: { title: 'Chat Support', desc: 'Talk to our caring AI companion about anything on your mind.' },
  game: { title: 'Refresh & Play', desc: 'Take a mental break with the Zip number-connecting puzzle game.' },
  helplines: { title: 'Helplines & Support', desc: 'Important numbers for child protection and abuse reporting.' },
};

function QuoteBanner() {
  const [quote, setQuote] = useState(QUOTES[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="quote-banner">
      <p className="quote-text">{quote.text}</p>
      <p className="quote-author">— {quote.author}</p>
    </div>
  );
}

function HomeSection() {
  const { user } = useUser();

  const features = [
    { icon: '🗺️', title: 'Safe Places', desc: 'Find temples, churches & police stations nearby' },
    { icon: '✋', title: 'Touch Safety', desc: 'Learn good vs bad touches with clear actions' },
    { icon: '🚨', title: 'Emergency Alert', desc: 'One-tap alert with live location to trusted contacts' },
    { icon: '🎤', title: 'Voice Support', desc: 'Speak your feelings with voice-enabled messages' },
    { icon: '💬', title: 'Chat Support', desc: 'AI companion for genuine, caring conversations' },
    { icon: '🎮', title: 'Refresh Game', desc: 'LinkedIn-style number puzzle to recharge' },
    { icon: '📞', title: 'Helplines', desc: 'Child helpline, POCSO, police & more' },
    { icon: '📹', title: 'Video Evidence', desc: 'Record & send emergency video to contacts' },
  ];

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        {user?.photo && (
          <img src={user.photo} alt="" style={{ width: 80, height: 80, borderRadius: '50%', border: '3px solid var(--primary)' }} />
        )}
        <div>
          <h2>Hello, {user?.name}! 👋</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            {user?.gender && `${user.gender} · `}Age {user?.age || '—'} · You are safe here.
          </p>
        </div>
      </div>

      <div className="card-grid">
        {features.map((f, i) => (
          <div key={i} className="card">
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{f.icon}</div>
            <h3>{f.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [section, setSection] = useState('home');
  const info = SECTION_TITLES[section];

  const renderSection = () => {
    switch (section) {
      case 'home': return <HomeSection />;
      case 'map': return <SafetyMap />;
      case 'touches': return <TouchEducation />;
      case 'emergency': return <EmergencyAlert />;
      case 'voice': return <VoiceMessage />;
      case 'chat': return <Chatbot />;
      case 'game': return <ConnectGame />;
      case 'helplines': return <Helplines />;
      default: return <HomeSection />;
    }
  };

  return (
    <div className="app-container">
      <Navbar activeSection={section} onNavigate={setSection} />
      <main className="main-content">
        <QuoteBanner />
        <div className="section-header">
          <h2>{info.title}</h2>
          <p>{info.desc}</p>
        </div>
        <div className="section">{renderSection()}</div>
      </main>
    </div>
  );
}
