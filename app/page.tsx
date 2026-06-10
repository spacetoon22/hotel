"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import VoiceAssistant from "./components/VoiceAssistant";

export default function Home() {
  const [user, setUser] = useState<{ id: string; name: string } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedId = localStorage.getItem("guest_id");
    const savedName = localStorage.getItem("guest_name");

    if (!savedId) {
      // 1. Immediately send them away if they don't have a token
      router.push("/login");
    } else {
      // 2. Only authorize rendering if they have a valid session token
      setUser({ id: savedId, name: savedName || "Guest" });
      setCheckingAuth(false);
    }
  }, [router]);

  // CRITICAL: If checking auth or user is null, return early! 
  // This completely blocks the hero, footer, and assistant from showing up.
  if (checkingAuth || !user) {
    return (
      <div style={{ display: "flex", height: "100vh", width: "100vw", backgroundColor: "#0a1929", justifyContent: "center", alignItems: "center", color: "#fff", fontFamily: "sans-serif", position: "fixed", top: 0, left: 0, zIndex: 99999 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: "18px", fontWeight: "500", marginBottom: "8px" }}>Securing Session...</p>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.5)" }}>Checking credentials against Atlas Aqua Sea registries</p>
        </div>
      </div>
    );
  }

  // ONLY RENDERS IF LOGGED IN successfully
  return (
    <main>
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-img"></div>
        <div className="hero-content">
          <p className="hero-tag">4-Star Hotel — Morocco</p>
          <h1>Welcome to<br /><span>Atlas Aqua Sea Hotel</span></h1>
          <p className="hero-sub">A unique experience between sea, pool, and Moroccan tradition.</p>
          <div className="hero-btns">
            <Link href="/hebergement" className="btn-primary">View Rooms</Link>
            <Link href="/contact" className="btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>

      {/* ── BOOKING BAR ── */}
      <section className="booking-bar">
        <div className="booking-field"><label>Check-in</label><input type="date" /></div>
        <div className="booking-field"><label>Check-out</label><input type="date" /></div>
        <div className="booking-field">
          <label>Guests</label>
          <select><option>1 guest</option><option>2 guests</option></select>
        </div>
        <Link href="/hebergement" className="btn-primary">Search</Link>
      </section>

      {/* ── WHY US ── */}
      <section className="section">
        <div className="section-header">
          <h2>Why Choose Atlas Aqua Sea Hotel?</h2>
          <p>Choose Atlas Aqua Sea Hotel for its unique natural setting, comfortable accommodations, and peaceful atmosphere.</p>
        </div>
      </section>

      {/* ── ROOMS PREVIEW ── */}
      <section className="section section-gray">
        <div className="section-header"><h2>Our Accommodations</h2></div>
        <div className="rooms-grid">
          <div className="room-card">
            <div className="room-info">
              <h3>Standard Room</h3>
              <div className="room-footer"><Link href="/hebergement" className="btn-sm">Book Now</Link></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-bottom">
          <p>© 2026 Atlas Aqua Sea Hotel. All rights reserved.</p>
        </div>
      </footer>

      {/* ── FLOATING VOICE AGENT BUTTON ── */}
      <VoiceAssistant userId={user.id} userName={user.name} />
    </main>
  );
}
