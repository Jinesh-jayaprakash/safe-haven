import { useState } from 'react';
import { GOOD_TOUCHES, BAD_TOUCHES } from '../data/touchEducation';

export default function TouchEducation() {
  const [tab, setTab] = useState('good');
  const [expanded, setExpanded] = useState(null);

  const items = tab === 'good' ? GOOD_TOUCHES : BAD_TOUCHES;

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <button
          className={`btn ${tab === 'good' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => { setTab('good'); setExpanded(null); }}
        >
          ✅ Good Touches
        </button>
        <button
          className={`btn ${tab === 'bad' ? 'btn-danger' : 'btn-outline'}`}
          onClick={() => { setTab('bad'); setExpanded(null); }}
        >
          🚫 Bad Touches
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', background: tab === 'good' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)' }}>
        <p style={{ fontSize: '1rem', lineHeight: 1.7 }}>
          {tab === 'good'
            ? 'Good touches make you feel safe, happy, and comfortable. They happen with people you trust, in open places, and never feel like a secret.'
            : 'Bad touches make you feel scared, confused, or uncomfortable. They often come with secrets, threats, or gifts. ALWAYS tell a trusted adult if this happens to you.'}
        </p>
      </div>

      <div className="card-grid">
        {items.map((item) => (
          <div
            key={item.id}
            className={`touch-card ${tab}`}
            onClick={() => setExpanded(expanded === item.id ? null : item.id)}
            style={{ cursor: 'pointer' }}
          >
            <div className="touch-emoji">{item.emoji}</div>
            <h3>{item.title}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.description}</p>
            <div className="touch-action" style={{ display: expanded === item.id ? 'block' : undefined }}>
              👉 {item.action}
            </div>
            {expanded !== item.id && (
              <p style={{ color: 'var(--primary-light)', fontSize: '0.8rem', marginTop: '0.5rem' }}>Tap to see action →</p>
            )}
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '1.5rem', borderColor: 'var(--accent)' }}>
        <h3>🛡️ Remember the Safety Rules</h3>
        <ul style={{ marginTop: '0.75rem', paddingLeft: '1.25rem', lineHeight: 2 }}>
          <li>Your body belongs to YOU</li>
          <li>It's OK to say NO to any touch that feels wrong</li>
          <li>Tell a trusted adult immediately — they WILL believe you</li>
          <li>Secrets about touching are NEVER OK</li>
          <li>Use the Emergency ALERT button if you're in danger</li>
        </ul>
      </div>
    </div>
  );
}
