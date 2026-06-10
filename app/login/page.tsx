"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [guestId, setGuestId] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login validation failed");
      }

      // If the user exists in MySQL, save their verified credentials!
      localStorage.setItem("guest_id", data.id);
      localStorage.setItem("guest_name", data.name);
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: "16px", background: "#0a1929", color: "#fff", fontFamily: "sans-serif" }}>
      <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "16px", background: "rgba(255,255,255,0.05)", padding: "40px", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.1)", width: "320px" }}>
        <h3 style={{ margin: "0 0 8px 0", textAlign: "center" }}>Atlas Aqua Sea Portal</h3>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.6)" }}>Guest Verification Key</label>
          <input 
            type="text" 
            placeholder="Enter identity code (e.g., HS95)" 
            value={guestId} 
            onChange={(e) => setGuestId(e.target.value)}
            disabled={isLoading}
            style={{ padding: "12px 16px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(0,0,0,0.2)", color: "#fff", outline: "none" }}
          />
        </div>

        {errorMsg && (
          <div style={{ color: "#ff6b6b", fontSize: "12px", textAlign: "center" }}>
            ⚠️ {errorMsg}
          </div>
        )}

        <button 
          type="submit" 
          disabled={isLoading || !guestId.trim()}
          style={{ padding: "12px", background: isLoading ? "rgba(255,255,255,0.2)" : "#0072ff", color: "#fff", border: "none", borderRadius: "12px", cursor: isLoading ? "not-allowed" : "pointer", fontWeight: "600", transition: "background 0.2s" }}
        >
          {isLoading ? "Verifying Record..." : "Confirm Secure Entry"}
        </button>
      </form>
    </div>
  );
}