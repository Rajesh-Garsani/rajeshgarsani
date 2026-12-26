import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./ChatBot.css";

const API_BASE =
  process.env.REACT_APP_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000";

const QUICK_PROMPTS = [
  "What are your skills?",
  "Show me your projects",
  "What services do you offer?",
  "How can I contact you?",
];

/* =========================================================
   Strip CKEditor HTML / entities -> clean readable text
   ========================================================= */
function cleanBotText(raw = "") {
  return String(raw)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p[^>]*>/gi, "\n\n")
    .replace(/<\/div>\s*<div[^>]*>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/li>/gi, "\n")
    .replace(/<p[^>]*>/gi, "")
    .replace(/<\/p>/gi, "\n")
    .replace(/<span[^>]*>/gi, "")
    .replace(/<\/span>/gi, "")
    .replace(/<em[^>]*>/gi, "*")
    .replace(/<\/em>/gi, "*")
    .replace(/<strong[^>]*>/gi, "**")
    .replace(/<\/strong>/gi, "**")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/* =========================================================
   Inline markdown / links parser
   Handles: **bold**, *italic*, `code`, email, URL, phone
   ========================================================= */
function renderInline(text, keyPrefix = "i") {
  const tokens = [];
  const regex =
    /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|https?:\/\/[^\s)]+|\+?\d[\d\s-]{8,}\d)/g;

  let lastIndex = 0;
  let match;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const m = match[0];

    if (m.startsWith("**") && m.endsWith("**")) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${idx++}`}>{m.slice(2, -2)}</strong>
      );
    } else if (m.startsWith("*") && m.endsWith("*") && m.length > 2) {
      tokens.push(
        <em key={`${keyPrefix}-i-${idx++}`}>{m.slice(1, -1)}</em>
      );
    } else if (m.startsWith("`") && m.endsWith("`")) {
      tokens.push(
        <code key={`${keyPrefix}-c-${idx++}`}>{m.slice(1, -1)}</code>
      );
    } else if (m.includes("@") && !m.startsWith("http")) {
      tokens.push(
        <a
          key={`${keyPrefix}-e-${idx++}`}
          href={`mailto:${m}`}
          className="cb-inline-link"
        >
          {m}
        </a>
      );
    } else if (m.startsWith("http")) {
      tokens.push(
        <a
          key={`${keyPrefix}-u-${idx++}`}
          href={m}
          target="_blank"
          rel="noopener noreferrer"
          className="cb-inline-link"
        >
          {m}
        </a>
      );
    } else {
      const cleanPhone = m.replace(/[^\d+]/g, "");
      tokens.push(
        <a
          key={`${keyPrefix}-p-${idx++}`}
          href={`tel:${cleanPhone}`}
          className="cb-inline-link"
        >
          {m.trim()}
        </a>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

function RichMessage({ text }) {
  const cleaned = cleanBotText(text);
  const lines = cleaned.split("\n");

  return (
    <div className="cb-rich">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="cb-spacer" />;

        if (/^[-*•]\s+/.test(trimmed)) {
          const content = trimmed.replace(/^[-*•]\s+/, "");
          return (
            <div key={i} className="cb-bullet-row">
              <span className="cb-bullet-dot" />
              <span>{renderInline(content, `l${i}`)}</span>
            </div>
          );
        }

        return (
          <p key={i} className="cb-paragraph">
            {renderInline(trimmed, `l${i}`)}
          </p>
        );
      })}
    </div>
  );
}

/* =========================================================
   Main Component
   ========================================================= */
function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! 👋 I'm Rajesh's portfolio assistant.\nAsk me about his **skills**, **projects**, **services**, or **contact info**.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, loading]);

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/api/chat/`, {
        message: text,
      });
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: res.data.reply || "Sorry, I couldn't answer that.",
        },
      ]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Sorry, I'm having trouble connecting right now. Please try again shortly.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <>
      {/* Floating Toggle */}
      <button
        type="button"
        className={`chatbot-toggle ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open portfolio chat assistant"
      >
        <i className={`fas ${isOpen ? "fa-times" : "fa-comment-dots"}`} />
        {!isOpen && <span className="chatbot-toggle-ping" aria-hidden="true" />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window" role="dialog" aria-label="Portfolio Chat">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-avatar-wrap">
              <div className="chatbot-avatar">RK</div>
              <span className="chatbot-online-dot" />
            </div>
            <div className="chatbot-header-info">
              <strong>Rajesh's Assistant</strong>
              <span>Portfolio Q&amp;A • Replies instantly</span>
            </div>
            <button
              type="button"
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <i className="fas fa-times" />
            </button>
          </div>

          {/* Messages */}
          <div className="chatbot-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-row ${m.sender}`}>
                {m.sender === "bot" && (
                  <div className="chat-mini-avatar" aria-hidden="true">
                    <i className="fas fa-robot" />
                  </div>
                )}
                <div className={`chat-bubble ${m.sender}`}>
                  {m.sender === "bot" ? (
                    <RichMessage text={m.text} />
                  ) : (
                    m.text
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-row bot">
                <div className="chat-mini-avatar" aria-hidden="true">
                  <i className="fas fa-robot" />
                </div>
                <div className="chat-bubble bot typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick prompts */}
          {messages.length <= 2 && (
            <div className="chatbot-quick">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  disabled={loading}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form className="chatbot-input" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about skills, projects, services..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <i className="fas fa-paper-plane" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default ChatBot;
