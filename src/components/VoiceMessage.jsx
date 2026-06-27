import { useState, useRef } from 'react';

export default function VoiceMessage() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [messages, setMessages] = useState([]);
  const [speaking, setSpeaking] = useState(false);
  const recognitionRef = useRef(null);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in your browser. Try Chrome or Edge.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let text = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
      }
      setTranscript(text);
    };

    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
    if (transcript.trim()) {
      setMessages((prev) => [...prev, { text: transcript.trim(), time: new Date().toLocaleTimeString() }]);
      setTranscript('');
    }
  };

  const speakMessage = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const speakAll = () => {
    const allText = messages.map((m) => m.text).join('. ');
    if (allText) speakMessage(allText);
  };

  const supportiveReplies = [
    "I hear you. You're very brave for speaking up. Remember, you are not alone.",
    "It's okay to feel scared. What you're feeling is valid. A trusted adult can help you.",
    "You did the right thing by sharing. Your safety is the most important thing.",
    "No one has the right to hurt you or make you uncomfortable. Tell me more if you'd like.",
  ];

  const playSupport = () => {
    const reply = supportiveReplies[Math.floor(Math.random() * supportiveReplies.length)];
    speakMessage(reply);
    setMessages((prev) => [...prev, { text: `[Voice Support] ${reply}`, time: new Date().toLocaleTimeString(), isBot: true }]);
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3>🎤 Voice-Enabled Messages</h3>
        <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0' }}>
          Speak your feelings safely. Your voice messages are stored here privately on your device.
          Tap the microphone to start, and tap again to save your message.
        </p>
      </div>

      <div className="voice-controls">
        <button
          className={`voice-btn record ${isListening ? 'active' : ''}`}
          onClick={isListening ? stopListening : startListening}
          title={isListening ? 'Stop recording' : 'Start recording'}
        >
          {isListening ? '⏹️' : '🎤'}
        </button>
        <button className="voice-btn play" onClick={speakAll} disabled={speaking || messages.length === 0} title="Play all messages">
          🔊
        </button>
        <button className="btn btn-primary" onClick={playSupport} style={{ borderRadius: '32px' }}>
          💜 Hear Supportive Message
        </button>
      </div>

      {isListening && (
        <div className="card" style={{ textAlign: 'center', borderColor: 'var(--danger)', marginBottom: '1rem' }}>
          <p style={{ color: 'var(--danger)', fontWeight: 600 }}>🔴 Listening... Speak now</p>
          <p style={{ fontStyle: 'italic', marginTop: '0.5rem' }}>{transcript || '...'}</p>
        </div>
      )}

      <div className="card">
        <h3>Your Voice Messages</h3>
        {messages.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>No messages yet. Tap the microphone to record your first message.</p>
        ) : (
          <div style={{ marginTop: '1rem' }}>
            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  padding: '0.75rem 1rem',
                  background: msg.isBot ? 'rgba(99,102,241,0.1)' : 'var(--bg)',
                  borderRadius: '10px',
                  marginBottom: '0.5rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ margin: 0 }}>{msg.text}</p>
                  <small style={{ color: 'var(--text-muted)' }}>{msg.time}</small>
                </div>
                <button
                  className="btn btn-outline"
                  style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                  onClick={() => speakMessage(msg.text)}
                >
                  🔊
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
