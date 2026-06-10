"use client";
import { useState, useEffect, useRef, FormEvent } from "react";
import Vapi from "@vapi-ai/web";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  isPartial?: boolean;
}

interface VoiceAssistantProps {
  userId: string;
  userName: string;
}

export default function VoiceAssistant({ userId, userName }: VoiceAssistantProps) {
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
          text: `Bienvenue à l'Aqua Mirage, ${userName}! 🌊 Speak or type to ask anything about your stay.`,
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
      // Assistant transcripts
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

      // User transcripts (from voice)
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
  }, [publicKey, userName]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isChatOpen, isTyping]);

  // ==================== NEW: Text Message Handler ====================
  const handleSendText = (e: FormEvent) => {
    e.preventDefault();
    if (!typeInput.trim() || !vapiRef.current || !isActive) return;

    const userMessage = typeInput.trim();

    // Add user message immediately to UI
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        text: userMessage,
        sender: "user",
      },
    ]);

    // Send to Vapi
    vapiRef.current.send({
      type: "add-message",
      message: {
        role: "user",
        content: userMessage,
      },
    });

    setTypeInput(""); // Clear input
  };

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
        await vapiRef.current.start(assistantId, {
          variableValues: {
            guest_id: userId,
            guest_name: userName,
          },
        });
      } catch {
        setUiError("Microphone access denied.");
        setIsConnecting(false);
      }
    }
  };

  return (
    <div style={{ position: "fixed", bottom: "24px", right: "24px", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "12px" }}>
      {/* CHAT WINDOW */}
      {isChatOpen && (
        <div style={{
          width: "340px",
          borderRadius: "20px",
          background: "rgba(15, 23, 42, 0.85)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: "0.5px solid rgba(255,255,255,0.12)",
          overflow: "hidden",
          boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
          display: "flex",
          flexDirection: "column",
        }}>
          {/* Header */}
          <div style={{
            padding: "12px 16px",
            background: "linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)",
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ position: "relative", width: "32px", height: "32px" }}>
                <div style={{
                  width: "32px", height: "32px", borderRadius: "50%",
                  background: "rgba(255,255,255,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px", color: "#fff", fontWeight: "600"
                }}>✦</div>
                {isActive && (
                  <div style={{
                    position: "absolute", bottom: "0", right: "0",
                    width: "9px", height: "9px", borderRadius: "50%",
                    background: "#22c55e", border: "2px solid #1d4ed8"
                  }} />
                )}
              </div>
              <div>
                <div style={{ fontSize: "13px", fontWeight: "600", color: "#fff" }}>Atlas Aqua AI</div>
                <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.65)", marginTop: "1px" }}>
                  {isActive ? "🟢 Streaming live..." : "🔴 Session idle"}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              style={{
                width: "26px", height: "26px", borderRadius: "50%",
                background: "rgba(255,255,255,0.15)", border: "none",
                cursor: "pointer", color: "#fff", fontSize: "12px",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}
            >✕</button>
          </div>

          {/* Messages Area */}
          <div style={{
            padding: "12px", display: "flex", flexDirection: "column",
            gap: "8px", maxHeight: "260px", overflowY: "auto",
            scrollbarWidth: "none"
          }}>
            {messages.length === 0 ? (
              <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", textAlign: "center", margin: "auto" }}>
                Start a voice call to begin.
              </p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} style={{
                  display: "flex", gap: "8px",
                  alignItems: "flex-end",
                  flexDirection: msg.sender === "user" ? "row-reverse" : "row",
                  alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                  maxWidth: "85%",
                  opacity: msg.isPartial ? 0.6 : 1,
                }}>
                  <div style={{
                    width: "24px", height: "24px", borderRadius: "50%", flexShrink: 0,
                    background: msg.sender === "user" ? "#1d4ed8" : "rgba(255,255,255,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "10px", color: "rgba(255,255,255,0.7)"
                  }}>
                    {msg.sender === "user" ? "U" : "✦"}
                  </div>
                  <div style={{
                    padding: "9px 13px",
                    borderRadius: msg.sender === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    fontSize: "12px", lineHeight: "1.55", color: "rgba(255,255,255,0.9)",
                    background: msg.sender === "user" ? "#1d4ed8" : "rgba(255,255,255,0.08)",
                    border: `0.5px solid ${msg.sender === "user" ? "transparent" : "rgba(255,255,255,0.1)"}`,
                    fontStyle: msg.isPartial ? "italic" : "normal"
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {/* Typing indicator */}
            {isTyping && (
              <div style={{ display: "flex", gap: "8px", alignItems: "flex-end", maxWidth: "85%" }}>
                <div style={{
                  width: "24px", height: "24px", borderRadius: "50%",
                  background: "rgba(255,255,255,0.1)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "10px", color: "rgba(255,255,255,0.7)"
                }}>✦</div>
                <div style={{
                  padding: "10px 14px",
                  borderRadius: "16px 16px 16px 4px",
                  background: "rgba(255,255,255,0.08)",
                  border: "0.5px solid rgba(255,255,255,0.1)",
                  display: "flex", gap: "4px", alignItems: "center"
                }}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} style={{
                      width: "6px", height: "6px", borderRadius: "50%",
                      background: "rgba(255,255,255,0.5)",
                      display: "inline-block",
                      animation: "bounce 1.2s infinite",
                      animationDelay: `${i * 0.2}s`
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Text Input */}
          {isActive && (
            <form onSubmit={handleSendText} style={{
              padding: "10px 12px",
              background: "rgba(0,0,0,0.25)",
              display: "flex", gap: "8px", alignItems: "center",
              borderTop: "0.5px solid rgba(255,255,255,0.08)"
            }}>
              <input
                type="text"
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value)}
                placeholder="Type your question..."
                style={{
                  flex: 1, background: "rgba(255,255,255,0.07)",
                  border: "0.5px solid rgba(255,255,255,0.12)",
                  borderRadius: "20px", padding: "8px 14px",
                  fontSize: "11px", color: "rgba(255,255,255,0.9)",
                  outline: "none"
                }}
              />
              <button type="submit" disabled={!typeInput.trim()} style={{
                width: "32px", height: "32px", borderRadius: "50%",
                background: typeInput.trim() ? "#1d4ed8" : "rgba(255,255,255,0.1)",
                border: "none", cursor: typeInput.trim() ? "pointer" : "default",
                color: "#fff", fontSize: "14px", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "background 0.15s"
              }}>↑</button>
            </form>
          )}
        </div>
      )}

      {/* Error Message */}
      {uiError && (
        <div style={{
          padding: "10px 14px", fontSize: "11px", color: "#f87171",
          background: "rgba(239,68,68,0.1)", borderRadius: "12px",
          border: "0.5px solid rgba(239,68,68,0.3)", maxWidth: "240px", textAlign: "center"
        }}>{uiError}</div>
      )}

      {/* Floating Dock */}
      <div style={{
        display: "flex", alignItems: "center", gap: "12px",
        background: "rgba(15,23,42,0.85)", backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "0.5px solid rgba(255,255,255,0.12)",
        borderRadius: "50px", padding: "8px 16px 8px 8px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.35)"
      }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: "48px", height: "48px" }}>
          {isActive && [0, 1, 2].map((i) => (
            <span key={i} style={{
              position: "absolute", width: "48px", height: "48px",
              borderRadius: "50%", border: "2px solid #1d4ed8",
              opacity: 0,
              animation: `pulse 2s ease-out infinite`,
              animationDelay: `${i * 0.5}s`,
              pointerEvents: "none"
            }} />
          ))}
          <button
            onClick={handleVoiceCall}
            disabled={isConnecting}
            style={{
              width: "48px", height: "48px", borderRadius: "50%",
              background: isActive ? "#dc2626" : "#1d4ed8",
              border: "none", cursor: isConnecting ? "not-allowed" : "pointer",
              fontSize: "20px", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "background 0.2s, transform 0.1s",
              position: "relative", zIndex: 1
            }}
          >
            {isConnecting ? "⏳" : isActive ? "🛑" : "🎙️"}
          </button>
        </div>

        <div>
          <div style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,0.9)" }}>Atlas Aqua AI</div>
          <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.45)", marginTop: "1px" }}>
            {isConnecting ? "Connecting..." : isActive ? "Connected — speaking" : "Tap to speak"}
          </div>
        </div>

        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          style={{
            padding: "6px 14px", borderRadius: "20px",
            background: isChatOpen ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.07)",
            border: "0.5px solid rgba(255,255,255,0.15)",
            color: "rgba(255,255,255,0.75)", fontSize: "11px",
            cursor: "pointer", fontWeight: "500", whiteSpace: "nowrap"
          }}
        >
          {isChatOpen ? "Hide" : "💬 Chat"}
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
      `}</style>
    </div>
  );
}