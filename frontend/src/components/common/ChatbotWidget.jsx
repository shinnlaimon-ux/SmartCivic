import { useEffect, useRef, useState } from 'react';
import chatbotIcon from '../../assets/chatbot_icon.png';
import { useAuth, useLanguage, useTheme } from '../../context/useAppContexts';
import { sendChatMessage } from '../../services/dataService';
import './ChatbotWidget.css';

const COPY = {
  en: {
    title: 'CivicBot',
    online: 'Online',
    greeting: 'Hi there! \u{1F44B}\nHow can I help you today?',
    placeholder: 'Type a message...',
    openLabel: 'Open CivicBot chat assistant',
    closeLabel: 'Close chat assistant',
    minimizeLabel: 'Minimize chat assistant',
    sendLabel: 'Send message',
    errorPrefix: 'Error: ',
  },
  hi: {
    title: 'CivicBot',
    online: 'ऑनलाइन',
    greeting: 'नमस्ते! \u{1F44B}\nआज मैं आपकी क्या मदद कर सकता हूँ?',
    placeholder: 'संदेश लिखें...',
    openLabel: 'CivicBot चैट सहायक खोलें',
    closeLabel: 'चैट सहायक बंद करें',
    minimizeLabel: 'चैट सहायक छोटा करें',
    sendLabel: 'संदेश भेजें',
    errorPrefix: 'त्रुटि: ',
  },
  pa: {
    title: 'CivicBot',
    online: 'ਆਨਲਾਈਨ',
    greeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! \u{1F44B}\nਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕੀ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?',
    placeholder: 'ਸੁਨੇਹਾ ਲਿਖੋ...',
    openLabel: 'CivicBot ਚੈਟ ਸਹਾਇਕ ਖੋਲ੍ਹੋ',
    closeLabel: 'ਚੈਟ ਸਹਾਇਕ ਬੰਦ ਕਰੋ',
    minimizeLabel: 'ਚੈਟ ਸਹਾਇਕ ਛੋਟਾ ਕਰੋ',
    sendLabel: 'ਸੁਨੇਹਾ ਭੇਜੋ',
    errorPrefix: 'ਗਲਤੀ: ',
  },
};

export function ChatbotWidget() {
  const { authLoading, isAuthenticated, role, activeUser } = useAuth();

  if (authLoading || !isAuthenticated || role !== 'citizen') {
    return null;
  }

  return (
    <ChatbotPanel
      key={activeUser?.citizen_id ?? activeUser?.username ?? 'citizen'}
    />
  );
}

function ChatbotPanel() {
  const { isDark } = useTheme();
  const { language } = useLanguage();
  const labels = COPY[language] || COPY.en;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  const displayMessages = [
    { role: 'bot', text: labels.greeting },
    ...messages,
  ];

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClose = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && isOpen) {
      handleClose();
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);

    try {
      const data = await sendChatMessage({
        message: text,
        session_id: sessionId,
        language,
      });
      if (data?.session_id) {
        setSessionId(data.session_id);
      }
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: data?.reply || 'Sorry, I had no reply.' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: `${labels.errorPrefix}${err.message || 'Request failed.'}`,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`sc-chatbot ${isDark ? 'dark' : ''}`}
      onKeyDown={handleKeyDown}
    >
      <section
        className={`sc-chatbot-window ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-label={labels.title}
        aria-hidden={!isOpen}
      >
        <header className="sc-chatbot-header">
          <div className="sc-chatbot-header-avatar">
            <img src={chatbotIcon} alt="" />
          </div>
          <div className="sc-chatbot-header-info">
            <span className="sc-chatbot-title">{labels.title}</span>
            <span className="sc-chatbot-status">
              <span className="sc-chatbot-status-dot" aria-hidden="true" />
              {labels.online}
            </span>
          </div>
          <div className="sc-chatbot-header-actions">
            <button
              type="button"
              className="sc-chatbot-icon-btn"
              onClick={handleClose}
              aria-label={labels.minimizeLabel}
              tabIndex={isOpen ? 0 : -1}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="6" y1="12" x2="18" y2="12" />
              </svg>
            </button>
            <button
              type="button"
              className="sc-chatbot-icon-btn"
              onClick={handleClose}
              aria-label={labels.closeLabel}
              tabIndex={isOpen ? 0 : -1}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            </button>
          </div>
        </header>

        <div className="sc-chatbot-messages" aria-live="polite">
          {displayMessages.map((msg, idx) => (
            <div key={idx} className={`sc-chatbot-row ${msg.role}`}>
              {msg.role === 'bot' && (
                <div className="sc-chatbot-msg-avatar bot" aria-hidden="true">
                  <img src={chatbotIcon} alt="" />
                </div>
              )}
              <div
                className={`sc-chatbot-bubble ${msg.role}${msg.isError ? ' error' : ''}`}
                dir="auto"
              >
                {msg.text}
              </div>
              {msg.role === 'user' && (
                <div className="sc-chatbot-msg-avatar user" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8.5" r="4" />
                    <path d="M4.5 19.5c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6v.5h-15v-.5z" />
                  </svg>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="sc-chatbot-row bot">
              <div className="sc-chatbot-msg-avatar bot" aria-hidden="true">
                <img src={chatbotIcon} alt="" />
              </div>
              <div
                className="sc-chatbot-bubble bot sc-chatbot-typing"
                aria-label="CivicBot is typing"
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <footer className="sc-chatbot-footer">
          <form className="sc-chatbot-form" onSubmit={handleSend}>
            <input
              ref={inputRef}
              type="text"
              className="sc-chatbot-input"
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={labels.placeholder}
              aria-label={labels.placeholder}
              disabled={loading}
              tabIndex={isOpen ? 0 : -1}
            />
            <button
              type="submit"
              className="sc-chatbot-send"
              disabled={loading || !input.trim()}
              aria-label={labels.sendLabel}
              tabIndex={isOpen ? 0 : -1}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
              </svg>
            </button>
          </form>
        </footer>
      </section>

      <button
        ref={launcherRef}
        type="button"
        className="sc-chatbot-launcher"
        onClick={handleToggle}
        aria-label={isOpen ? labels.closeLabel : labels.openLabel}
        aria-expanded={isOpen}
      >
        <img src={chatbotIcon} alt="" />
      </button>
    </div>
  );
}
