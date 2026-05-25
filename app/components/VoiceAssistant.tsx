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
  
  const vapiRef = useRef<Vapi | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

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
      setMessages([{ id: "welcome", text: "🎙️ Connected! Speak or type below to interact...", sender: "ai" }]);
    });

    vapiInstance.on("call-end", () => {
      setIsConnecting(false);
      setIsActive(false);
    });

    vapiInstance.on("error", (error) => {
      console.error("Vapi Error:", error);
      setUiError("Voice stream unavailable.");
      setIsConnecting(false);
      setIsActive(false);
    });

    vapiInstance.on("message", (message: any) => {
      if (message.type === "transcript" && message.role === "assistant") {
        setMessages((prev) => {
          const filtered = prev.filter((m) => !m.isPartial);
          return [
            ...filtered,
            {
              id: message.timestamp || Date.now().toString(),
              text: message.transcript,
              sender: "ai",
              isPartial: message.transcriptType === "partial"
            }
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
              isPartial: message.transcriptType === "partial"
            }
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
  }, [messages, isChatOpen]);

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
      } catch (error) {
        setUiError("Microphone access denied.");
        setIsConnecting(false);
      }
    }
  };

  // Inject a manual text input string directly into the active Vapi model session
  const handleSendTextReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typeInput.trim() || !vapiRef.current || !isActive) return;

    // 1. Manually push our typed text to the screen UI feed immediately
    const userMsgId = Date.now().toString();
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, text: typeInput, sender: "user" }
    ]);

    // 2. Dispatch text command request through Vapi Session Data Layer
    vapiRef.current.send({
      type: "add-message",
      message: {
        role: "user",
        content: typeInput,
      },
    });

    setTypeInput("");
  };

  return (
    <div 
      className="flex flex-col items-end gap-3 font-sans"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        pointerEvents: 'auto'
      }}
    >
      {/* ── LIVE INTERACTION WINDOW ── */}
      {isChatOpen && (
        <div className="w-80 h-96 bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden transition-all duration-200">
          <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold">Live AI Interaction</h4>
              <p className="text-[10px] text-blue-100">
                {isActive ? "🟢 Streaming live interaction..." : "🔴 Call Session Idle"}
              </p>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="text-white hover:text-gray-200 text-lg">✕</button>
          </div>

          {/* Transcripts Display Box */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-gray-50 flex flex-col">
            {messages.length === 0 ? (
              <p className="text-[11px] text-gray-400 text-center my-auto">
                No active session data. Click "Voice Call" to start interacting.
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[85%] p-2.5 rounded-2xl text-xs line-height-relaxed ${
                    msg.sender === "user"
                      ? "bg-blue-600 text-white self-end rounded-tr-none"
                      : "bg-white text-gray-800 self-start rounded-tl-none border border-gray-200 shadow-sm"
                  } ${msg.isPartial ? "opacity-60 italic" : "opacity-100"}`}
                >
                  {msg.text}
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* ── INTERACTIVE TEXT-REPLY FORM ── */}
          {isActive && (
            <form onSubmit={handleSendTextReply} className="p-2.5 bg-white border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={typeInput}
                onChange={(e) => setTypeInput(e.target.value)}
                placeholder="Type your question to the AI..."
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-blue-500 text-black placeholder-gray-400"
              />
              <button 
                type="submit"
                disabled={!typeInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white px-3 py-2 rounded-xl text-xs font-semibold transition-colors duration-150"
              >
                Send
              </button>
            </form>
          )}
        </div>
      )}

      {/* ── ERROR DISPLAY ── */}
      {uiError && (
        <div className="p-3 text-xs text-red-700 bg-red-50 rounded-xl border border-red-200 shadow-md max-w-xs text-center">
          {uiError}
        </div>
      )}

      {/* ── CONTROL DOCK PANEL ── */}
      <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-gray-100 w-72 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 mb-1">
          <span className={`h-2.5 w-2.5 rounded-full ${isActive ? "bg-green-500 animate-pulse" : "bg-blue-500"}`}></span>
          <h4 className="text-sm font-bold text-gray-800">Atlas Aqua AI</h4>
        </div>
        <p className="text-xs text-gray-500 mb-4 px-2">
          {isActive ? "Connected! Speak or type into the window." : "Have a question? Talk with our concierge."}
        </p>

        <div className="flex gap-2 w-full justify-center">
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
              isChatOpen ? "bg-gray-200 text-gray-800" : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            }`}
          >
            📋 {isChatOpen ? "Hide Text" : "Show Text"}
          </button>

          <button
            onClick={handleVoiceCall}
            disabled={isConnecting}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 shadow-sm active:scale-95 ${
              isActive
                ? "bg-red-500 hover:bg-red-600 text-white animate-pulse"
                : isConnecting
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {isConnecting ? "🔄 Connecting..." : isActive ? "🛑 Stop" : "📞 Voice Call"}
          </button>
        </div>
      </div>
    </div>
  );
}