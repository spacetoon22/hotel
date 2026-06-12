"use client";

import { useState, useEffect, useRef } from "react";
import Vapi from "@vapi-ai/web";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  isPartial?: boolean;
}

export default function VoiceAssistant() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [uiError, setUiError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typeInput, setTypeInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const vapiRef = useRef<Vapi | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
  const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

  useEffect(() => {
    if (!publicKey) return;
    const vapiInstance = new Vapi(publicKey);
    vapiRef.current = vapiInstance;

    vapiInstance.on("call-start", () => {
      setIsConnecting(false);
      setIsActive(true);
      setIsChatOpen(true);
      setUiError(null);
      setMessages([
        {
          id: "welcome",
          text: "Bienvenue à l'Aqua Mirage! 🌊 Speak or type to ask anything about your stay.",
          sender: "ai",
        },
      ]);
    });

    vapiInstance.on("call-end", () => {
      setIsConnecting(false);
      setIsActive(false);
      setIsTyping(false);
    });

    vapiInstance.on("error", (error) => {
      console.error("Vapi Error:", error);
      setUiError("Voice stream unavailable.");
      setIsConnecting(false);
      setIsActive(false);
    });

    vapiInstance.on("message", (message: any) => {
      if (message.type === "transcript" && message.role === "assistant") {
        if (message.transcriptType === "partial") {
          setIsTyping(true);
          if (typingTimer.current) clearTimeout(typingTimer.current);
          typingTimer.current = setTimeout(() => setIsTyping(false), 1500);
        } else {
          setIsTyping(false);
        }
        setMessages((prev) => {
          const filtered = prev.filter((m) => !m.isPartial);
          return [
            ...filtered,
            {
              id: message.timestamp || Date.now().toString(),
              text: message.transcript,
              sender: "ai",
              isPartial: message.transcriptType === "partial",
            },
          ];
        });
      }
      if (message.type === "transcript" && message.role === "user") {
        setMessages((prev) => {
          const filtered = prev.filter((m) => !m.isPartial || m.sender !== "user");
          return [
            ...filtered,
            {
              id: message.timestamp || Date.now().toString(),
              text: message.transcript,
              sender: "user",
              isPartial: message.transcriptType === "partial",
            },
          ];
        });
      }
    });

    return () => {
      vapiInstance.removeAllListeners();
    };
  }, [publicKey]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isChatOpen, isTyping]);

  const handleVoiceCall = async () => {
    setUiError(null);
    if (!vapiRef.current || !assistantId) {
      setUiError("Configuration keys missing.");
      return;
    }
    if (isActive) {
      vapiRef.current.stop();
    } else {
      setIsConnecting(true);
      try {
        await vapiRef.current.start(assistantId);
      } catch {
        setUiError("Microphone access denied.");
        setIsConnecting(false);
      }
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeInput.trim() || !vapiRef.current || !isActive) return;
    setMessages((prev) => [...prev, { id: Date.now().toString(), text: typeInput, sender: "user" }]);
    vapiRef.current.send({ type: "add-message", message: { role: "user", content: typeInput } });
    setTypeInput("");
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "32px",
        right: "32px",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "16px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ── CHAT WINDOW ── */}
      {isChatOpen && (
        <div
          style={{
            width: "360px",
            borderRadius: "24px",
            background: "rgba(10, 25, 41, 0.75)",
            backdropFilter: "blur(30px)",
            WebkitBackdropFilter: "blur(30px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            overflow: "hidden",
            boxShadow: "0 32px 64px rgba(0, 0, 0, 0.6)",
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          {/* ── CHAT BACKGROUND MOTION VISUAL ── */}
          <div className={`chat-bg-motion ${isActive ? "state-active" : "state-idle"}`}>
            <div className="chat-fluid chat-fluid-1" />
            <div className="chat-fluid chat-fluid-2" />
            <div className="chat-fluid chat-fluid-3" />
            <div className="chat-fluid chat-fluid-4" />
          </div>
          {/* Header */}
          <div
            style={{
              padding: "16px 20px",
              background: "linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 100%)",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ position: "relative", width: "24px", height: "24px" }}>
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    background: isActive
                      ? "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)"
                      : "rgba(255,255,255,0.2)",
                  }}
                />
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: "600", color: "#fff", letterSpacing: "-0.01em" }}>
                  Aqua Mirage AI
                </div>
                <div style={{ fontSize: "11px", color: isActive ? "#00f2fe" : "rgba(255,255,255,0.45)", marginTop: "2px" }}>
                  {isActive ? "Streaming Live" : "Idle"}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "rgba(255,255,255,0.4)",
                fontSize: "16px",
                padding: "4px",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}
            >
              ✕
            </button>
          </div>

          {/* Messages Container */}
          <div
            style={{
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              height: "320px",
              overflowY: "auto",
              scrollbarWidth: "none",
            }}
          >
            {messages.length === 0 ? (
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", textAlign: "center", margin: "auto" }}>
                Tap the microphone below to begin.
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    display: "flex",
                    flexDirection: msg.sender === "user" ? "row-reverse" : "row",
                    alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                    maxWidth: "85%",
                    opacity: msg.isPartial ? 0.5 : 1,
                    transition: "opacity 0.2s",
                  }}
                >
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: msg.sender === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                      fontSize: "13px",
                      lineHeight: "1.5",
                      color: "#fff",
                      background: msg.sender === "user" ? "#0072ff" : "rgba(255,255,255,0.08)",
                      border: `1px solid ${msg.sender === "user" ? "transparent" : "rgba(255,255,255,0.05)"}`,
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {isTyping && (
              <div style={{ display: "flex", paddingLeft: "4px", gap: "4px", alignItems: "center" }}>
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: "#00f2fe",
                      display: "inline-block",
                      animation: "ai-bounce 1.4s infinite ease-in-out both",
                      animationDelay: `${i * 0.16}s`,
                    }}
                  />
                ))}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Text input form */}
          {isActive && (
            <form
              onSubmit={handleSendText}
              style={{
                padding: "12px 16px",
                background: "rgba(0,0,0,0.2)",
                display: "flex",
                gap: "10px",
                alignItems: "center",
                borderTop: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <input
                type="text"
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value)}
                placeholder="Type a message..."
                style={{
                  flex: 1,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "99px",
                  padding: "10px 16px",
                  fontSize: "13px",
                  color: "#fff",
                  outline: "none",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(0,242,254,0.4)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
              />
              <button
                type="submit"
                disabled={!typeInput.trim()}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: typeInput.trim() ? "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)" : "rgba(255,255,255,0.05)",
                  border: "none",
                  cursor: typeInput.trim() ? "pointer" : "default",
                  color: typeInput.trim() ? "#050b14" : "rgba(255,255,255,0.2)",
                  fontSize: "16px",
                  fontWeight: "bold",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                }}
              >
                ↑
              </button>
            </form>
          )}
        </div>
      )}

      {/* ── ERROR DISPLAY ── */}
      {uiError && (
        <div
          style={{
            padding: "10px 16px",
            fontSize: "12px",
            color: "#ff6b6b",
            background: "rgba(255,107,107,0.1)",
            borderRadius: "14px",
            border: "1px solid rgba(255,107,107,0.2)",
            maxWidth: "280px",
            backdropFilter: "blur(10px)",
          }}
        >
          {uiError}
        </div>
      )}

      {/* ── FLOATING CONTROLLER DOCK ── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          background: "rgba(10, 25, 41, 0.7)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "99px",
          padding: "8px 24px 8px 8px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
        }}
      >
        {/* Visual Assistant Button Shell */}
        <div
          style={{
            position: "relative",
            width: "54px",
            height: "54px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/*
           * MOTION VISUAL — now always visible (idle + active).
           * Idle   → slow, gentle, lower opacity (calm / inviting)
           * Active → faster, brighter (energetic / listening)
           */}
          <div className={`motion-visual-container ${isActive ? "state-active" : "state-idle"}`}>
            <div className="fluid-layer fluid-1"></div>
            <div className="fluid-layer fluid-2"></div>
            <div className="fluid-layer fluid-3"></div>
          </div>

          {/* Interaction Button */}
          <button
            onClick={handleVoiceCall}
            disabled={isConnecting}
            className={`action-btn-trigger ${isActive ? "active" : ""}`}
            style={{
              width: "46px",
              height: "46px",
              borderRadius: "50%",
              /* Idle: semi-transparent so the motion behind shows through */
              background: isActive
                ? "transparent"
                : "rgba(10, 25, 41, 0.45)",
              border: isActive
                ? "none"
                : "1px solid rgba(255,255,255,0.15)",
              cursor: isConnecting ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              zIndex: 10,
              boxShadow: isActive ? "none" : "0 0 0 0 transparent",
              transition: "background 0.4s ease, border 0.4s ease, transform 0.2s ease",
              backdropFilter: isActive ? "none" : "blur(4px)",
            }}
          >
            {isConnecting ? (
              <span className="spinner-loader" />
            ) : isActive ? (
              <div style={{ width: "14px", height: "14px", background: "#fff", borderRadius: "3px" }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                <path d="M19 10v1a7 7 0 0 1-14 0v-1M12 19v4M8 23h8"/>
              </svg>
            )}
          </button>
        </div>

        {/* Status Copy */}
        <div style={{ pointerEvents: "none" }}>
          <div style={{ fontSize: "14px", fontWeight: "600", color: "#fff", letterSpacing: "-0.01em" }}>
            Aqua Mirage AI
          </div>
          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.45)", marginTop: "2px" }}>
            {isConnecting ? "Connecting..." : isActive ? "Listening..." : "Tap to converse"}
          </div>
        </div>

        {/* Interface Switcher */}
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          style={{
            padding: "8px 16px",
            borderRadius: "99px",
            background: isChatOpen ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: isChatOpen ? "#fff" : "rgba(255,255,255,0.7)",
            fontSize: "12px",
            fontWeight: "500",
            cursor: "pointer",
            whiteSpace: "nowrap",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.15)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = isChatOpen ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)")}
        >
          {isChatOpen ? "Hide Panel" : "View Chat"}
        </button>
      </div>

      {/* ── STYLES ── */}
      <style>{`
        /* ── Chat Window Background Motion ── */
        .chat-bg-motion {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
          border-radius: 24px;
          transition: opacity 0.6s ease;
        }

        .chat-bg-motion.state-idle {
          opacity: 0.18;
        }

        .chat-bg-motion.state-active {
          opacity: 0.32;
        }

        .chat-fluid {
          position: absolute;
          border-radius: 50%;
          mix-blend-mode: screen;
        }

        /* Large blob — top-left */
        .chat-fluid-1 {
          width: 280px;
          height: 280px;
          top: -80px;
          left: -60px;
          background: radial-gradient(circle, #00f2fe 0%, transparent 70%);
          animation: chat-drift-1 9s infinite ease-in-out alternate;
        }

        /* Medium blob — bottom-right */
        .chat-fluid-2 {
          width: 220px;
          height: 220px;
          bottom: -60px;
          right: -40px;
          background: radial-gradient(circle, #4facfe 0%, transparent 70%);
          animation: chat-drift-2 11s infinite ease-in-out alternate;
        }

        /* Small accent — center */
        .chat-fluid-3 {
          width: 160px;
          height: 160px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, #0055ff 0%, transparent 70%);
          animation: chat-drift-3 7s infinite ease-in-out alternate;
        }

        /* Extra glow — top-right */
        .chat-fluid-4 {
          width: 180px;
          height: 180px;
          top: -40px;
          right: -20px;
          background: radial-gradient(circle, #00c6ff 0%, transparent 70%);
          animation: chat-drift-1 13s infinite ease-in-out alternate-reverse;
        }

        .chat-bg-motion.state-active .chat-fluid-1 { animation-duration: 5s; }
        .chat-bg-motion.state-active .chat-fluid-2 { animation-duration: 6s; }
        .chat-bg-motion.state-active .chat-fluid-3 { animation-duration: 4s; }
        .chat-bg-motion.state-active .chat-fluid-4 { animation-duration: 7s; }

        @keyframes chat-drift-1 {
          0%   { transform: translate(0px, 0px) scale(1); }
          50%  { transform: translate(30px, 20px) scale(1.1); }
          100% { transform: translate(10px, 40px) scale(0.95); }
        }

        @keyframes chat-drift-2 {
          0%   { transform: translate(0px, 0px) scale(1); }
          50%  { transform: translate(-25px, -15px) scale(1.08); }
          100% { transform: translate(-10px, -30px) scale(0.92); }
        }

        @keyframes chat-drift-3 {
          0%   { transform: translate(-50%, -50%) scale(1); }
          50%  { transform: translate(-50%, -50%) scale(1.2); }
          100% { transform: translate(-50%, -50%) scale(0.85); }
        }

        /* Ensure all chat content sits above the background */
        .chat-bg-motion ~ * {
          position: relative;
          z-index: 1;
        }

        /* ── Motion Visual Container ── */
        .motion-visual-container {
          position: absolute;
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          mix-blend-mode: screen;
          pointer-events: none;
          transition: filter 0.6s ease, opacity 0.6s ease;
        }

        /* IDLE state — softer, slower blur */
        .motion-visual-container.state-idle {
          filter: blur(2px);
          opacity: 0.75;
        }

        /* ACTIVE state — sharper, brighter */
        .motion-visual-container.state-active {
          filter: blur(1px);
          opacity: 1;
        }

        /* ── Fluid Blobs ── */
        .fluid-layer {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 42% 58% 70% 30% / 45% 45% 55% 55%;
        }

        /* Idle animations — slow & dreamy */
        .state-idle .fluid-1 {
          background: radial-gradient(circle at 30% 30%, #00f2fe, transparent 70%);
          animation: fluid-morph 6s infinite linear;
          opacity: 0.75;
        }
        .state-idle .fluid-2 {
          background: radial-gradient(circle at 70% 60%, #4facfe, transparent 70%);
          animation: fluid-morph 8s infinite linear reverse;
          opacity: 0.6;
        }
        .state-idle .fluid-3 {
          background: radial-gradient(circle at 40% 80%, #0055ff, transparent 70%);
          animation: fluid-morph 5s infinite linear;
          opacity: 0.4;
        }

        /* Active animations — fast & energetic */
        .state-active .fluid-1 {
          background: radial-gradient(circle at 30% 30%, #00f2fe, transparent 70%);
          animation: fluid-morph 3.5s infinite linear;
          opacity: 0.8;
        }
        .state-active .fluid-2 {
          background: radial-gradient(circle at 70% 60%, #4facfe, transparent 70%);
          animation: fluid-morph 4.5s infinite linear reverse;
          opacity: 0.7;
        }
        .state-active .fluid-3 {
          background: radial-gradient(circle at 40% 80%, #0000ff, transparent 70%);
          animation: fluid-morph 2.8s infinite linear;
          opacity: 0.5;
        }

        /* ── Button ── */
        .action-btn-trigger:active {
          transform: scale(0.95);
        }

        /* ── Spinner ── */
        .spinner-loader {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255,255,255,0.2);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spinning 0.8s infinite linear;
        }

        /* ── Keyframes ── */
        @keyframes fluid-morph {
          0%   { border-radius: 42% 58% 70% 30% / 45% 45% 55% 55%; transform: rotate(0deg)   scale(1);    }
          33%  { border-radius: 70% 30% 52% 48% / 60% 40% 60% 40%; transform: rotate(120deg) scale(1.15); }
          66%  { border-radius: 50% 50% 30% 70% / 40% 60% 30% 70%; transform: rotate(240deg) scale(0.95); }
          100% { border-radius: 42% 58% 70% 30% / 45% 45% 55% 55%; transform: rotate(360deg) scale(1);    }
        }

        @keyframes spinning {
          to { transform: rotate(360deg); }
        }

        @keyframes ai-bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%            { transform: scale(1.2); opacity: 1;   }
        }
      `}</style>
    </div>
  );
}
