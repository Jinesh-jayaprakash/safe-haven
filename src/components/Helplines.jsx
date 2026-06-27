import { HELPLINES } from '../data/helplines';

export default function Helplines() {
  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem', background: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.3)' }}>
        <h3>🆘 Important Emergency Numbers</h3>
        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          These helplines are free, confidential, and available 24/7. Don't hesitate to call if you need help.
        </p>
      </div>

      <div className="card-grid">
        {HELPLINES.map((h, i) => (
          <div key={i} className="card helpline-card">
            <div className="helpline-icon">{h.icon}</div>
            <div>
              <strong>{h.name}</strong>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0.25rem 0' }}>
                {h.description}
              </p>
              <div className="helpline-number">
                <a href={`tel:${h.number.replace(/-/g, '')}`}>📞 {h.number}</a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
