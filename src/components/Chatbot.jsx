import { useState, useRef, useEffect } from 'react';

const INITIAL_MESSAGE = {
  role: 'bot',
  text: "Hi there! I'm here to listen and support you. 💜 You can tell me anything — how you're feeling, if something happened, or if you just need someone to talk to. Everything you share stays private. How are you doing today?",
};

function getBotResponse(input) {
  const lower = input.toLowerCase();

  if (lower.match(/scared|afraid|frightened|fear/)) {
    return "It's completely okay to feel scared. Fear is your body's way of telling you something isn't right. You're very brave for talking about it. Can you tell me more about what's making you feel this way? And remember — if you're in immediate danger, use the Emergency ALERT button.";
  }
  if (lower.match(/hurt|hit|beat|pain|injur/)) {
    return "I'm so sorry you're going through this. No one should hurt you. This is NOT your fault. Please tell a trusted adult — a parent, teacher, or call Childline at 1098. Would you like me to help you think about who you could talk to?";
  }
  if (lower.match(/touch|touched|touching|private/)) {
    return "Thank you for trusting me with this. If someone touched you in a way that felt wrong or made you uncomfortable, that is NEVER okay — even if they told you to keep it secret. You did the right thing by speaking up. I strongly encourage you to tell a trusted adult or call the POCSO helpline at 14417.";
  }
  if (lower.match(/secret|don't tell|do not tell|threat/)) {
    return "When someone tells you to keep a secret about touching or hurting, they are trying to scare you into silence. Adults who care about you WILL believe you. Threats are lies. You are safe to tell the truth. Who is a trusted adult in your life?";
  }
  if (lower.match(/sad|cry|crying|depressed|lonely/)) {
    return "I hear you, and your feelings matter. Feeling sad or lonely is hard, especially when you're dealing with difficult things. You're not alone — there are people who want to help. Talking to a counselor or calling Childline (1098) can really help. What's been on your mind?";
  }
  if (lower.match(/help|emergency|danger|unsafe/)) {
    return "If you're in danger right now, please use the 🚨 ALERT button on the Emergency page — it will send your location to your trusted contacts. You can also call Police (100) or Childline (1098) immediately. Your safety comes first. Are you safe right now?";
  }
  if (lower.match(/thank|thanks/)) {
    return "You're welcome! Remember, reaching out for help is a sign of strength, not weakness. I'm always here if you need to talk more. Take care of yourself! 💜";
  }
  if (lower.match(/hello|hi|hey|good morning|good evening/)) {
    return "Hello! I'm glad you're here. This is a safe space to talk about anything on your mind. How are you feeling today?";
  }
  if (lower.match(/who are you|what are you/)) {
    return "I'm your Safe Haven support companion. I'm here to listen without judgment, help you understand your feelings, and guide you toward the right help. I'm not a replacement for a real counselor, but I'm always here to talk.";
  }
  if (lower.match(/school|teacher|class/)) {
    return "School should be a safe place. If something happened at school — bullying, inappropriate behavior, or anything that made you uncomfortable — you can talk to a teacher, counselor, or principal you trust. Would you like help thinking about what to say?";
  }
  if (lower.match(/family|parent|mom|dad|mother|father/)) {
    return "Family relationships can be complicated. If someone in your family is hurting you or making you feel unsafe, please know that it's okay to tell another trusted adult — a teacher, relative, or call Childline at 1098. You deserve to feel safe at home.";
  }
  if (lower.match(/yes|yeah|yep/)) {
    return "Thank you for sharing. I'm listening. Can you tell me more about what's going on? Take your time — there's no rush.";
  }
  if (lower.match(/no|nope|not really/)) {
    return "That's okay. You don't have to share anything you're not ready for. I'm here whenever you want to talk. Is there anything else on your mind, or would you like to know about the safety resources available here?";
  }

  return "Thank you for sharing that with me. I want you to know that what you're going through matters, and you don't have to face it alone. If you'd like, you can tell me more details, or I can help you find the right helpline or trusted person to talk to. What would feel most helpful right now?";
}

export default function Chatbot() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const response = getBotResponse(userMsg.text);
      setMessages((prev) => [...prev, { role: 'bot', text: response }]);
      setTyping(false);
    }, 800 + Math.random() * 700);
  };

  const quickReplies = [
    "I'm scared",
    "Someone hurt me",
    "I need help",
    "Bad touch happened",
    "I feel sad",
  ];

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <h3>💬 Safe Haven Chat Support</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
          A caring AI companion to talk about your situation. Private, judgment-free, and always here for you.
        </p>
      </div>

      <div className="chat-container">
        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble ${msg.role}`}>
              {msg.text}
            </div>
          ))}
          {typing && (
            <div className="chat-bubble bot" style={{ opacity: 0.7 }}>
              typing...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderTop: '1px solid var(--border)' }}>
          {quickReplies.map((q) => (
            <button
              key={q}
              className="btn btn-outline"
              style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderRadius: '20px' }}
              onClick={() => { setInput(q); }}
            >
              {q}
            </button>
          ))}
        </div>

        <div className="chat-input-area">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message here..."
          />
          <button className="btn btn-primary" onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
