import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, X, Send } from 'lucide-react';
import { WELCOME, CHIP_LABELS, getReply, replyForId } from '../data/chatbotData.js';

let counter = 0;
const nextId = () => {
  counter += 1;
  return counter;
};

function BotLink({ link, onNavigate }) {
  if (link.to) {
    return (
      <Link to={link.to} className="chat-link" onClick={onNavigate}>
        {link.label}
      </Link>
    );
  }
  return (
    <a
      href={link.href}
      className="chat-link"
      {...(link.newTab ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {link.label}
    </a>
  );
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [{ id: nextId(), from: 'bot', ...WELCOME }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);

  const listRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the newest message in view
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  // Focus the text box when the chat opens
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    fabRef.current?.focus();
  };

  const ask = (text, intentId) => {
    const clean = text.trim().slice(0, 200);
    if (!clean || typing) return;

    setMessages((m) => [...m.slice(-59), { id: nextId(), from: 'user', text: clean }]);
    setTyping(true);

    timer.current = setTimeout(() => {
      const reply = intentId ? replyForId(intentId) : getReply(clean);
      setMessages((m) => [...m, { id: nextId(), from: 'bot', ...reply }]);
      setTyping(false);
    }, 450);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim() || typing) return;
    ask(input);
    setInput('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
  };

  const lastId = messages[messages.length - 1]?.id;

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Chat assistant" onKeyDown={onKeyDown}>
          <header className="chat-head">
            <span className="chat-avatar" aria-hidden="true">MK</span>
            <div className="chat-title">
              <strong>MK Assistant</strong>
              <small>Ask about our services</small>
            </div>
            <button type="button" className="chat-x" onClick={close} aria-label="Close chat">
              <X size={20} />
            </button>
          </header>

          <div className="chat-body" ref={listRef} role="log" aria-live="polite" aria-label="Chat messages">
            {messages.map((m) => (
              <div key={m.id} className={`chat-msg ${m.from}`}>
                <div className="chat-bubble">
                  <p>{m.text}</p>
                  {m.links?.length > 0 && (
                    <div className="chat-links">
                      {m.links.map((l) => (
                        <BotLink key={l.label} link={l} onNavigate={() => setOpen(false)} />
                      ))}
                    </div>
                  )}
                </div>

                {m.id === lastId && !typing && m.chips?.length > 0 && (
                  <div className="chat-chips">
                    {m.chips.map((id) => (
                      <button key={id} type="button" onClick={() => ask(CHIP_LABELS[id] || id, id)}>
                        {CHIP_LABELS[id] || id}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="chat-msg bot">
                <div className="chat-bubble chat-typing" aria-label="The assistant is typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
          </div>

          <form className="chat-form" onSubmit={submit}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={200}
              placeholder="Type your question..."
              aria-label="Type your question"
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={!input.trim() || typing} aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
          <p className="chat-note">Automated assistant. For prices and bookings, our team will help you.</p>
        </div>
      )}

      <button
        ref={fabRef}
        type="button"
        className="chat-fab"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? 'Close chat' : 'Chat with us'}
        aria-expanded={open}
      >
        {open ? <X size={26} aria-hidden="true" /> : <MessageCircle size={26} aria-hidden="true" />}
      </button>
    </>
  );
}