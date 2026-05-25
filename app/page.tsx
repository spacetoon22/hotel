import Link from "next/link";
// Fix: Corrected the import path and component name
import VoiceAssistant from "./components/VoiceAssistant";

export default function Home() {
  return (
    <main>
      
      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-img">
          {/* IMAGE: aerial view of luxury moroccan hotel with pool and ocean */}
        </div>
        <div className="hero-content">
          <p className="hero-tag">4-Star Hotel — Morocco</p>
          <h1>Welcome to<br /><span>Atlas Aqua Sea Hotel</span></h1>
          <p className="hero-sub">
            A unique experience between sea, pool, and Moroccan tradition.
          </p>
          <div className="hero-btns">
            <Link href="/hebergement" className="btn-primary">View Rooms</Link>
            <Link href="/contact" className="btn-outline">Contact Us</Link>
          </div>
        </div>
      </section>

      {/* ── BOOKING BAR ── */}
      <section className="booking-bar">
        <div className="booking-field">
          <label>Check-in</label>
          <input type="date" />
        </div>
        <div className="booking-field">
          <label>Check-out</label>
          <input type="date" />
        </div>
        <div className="booking-field">
          <label>Guests</label>
          <select>
            <option>1 guest</option>
            <option>2 guests</option>
            <option>3 guests</option>
            <option>4+ guests</option>
          </select>
        </div>
        <Link href="/hebergement" className="btn-primary">Search</Link>
      </section>

      {/* ── WHY US ── */}
      <section className="section">
        <div className="section-header">
          <h2>Why Choose Atlas Aqua Sea Hotel?</h2>
          <p>
            Choose Atlas Aqua Sea Hotel for its unique natural setting, comfortable
            accommodations, and peaceful atmosphere. Combining relaxation,
            accessibility, and quality hospitality, we ensure a pleasant and
            rejuvenating experience for every guest.
          </p>
        </div>
      </section>

      {/* ── ROOMS PREVIEW ── */}
      <section className="section section-gray">
        <div className="section-header">
          <h2>Our Accommodations</h2>
          <p>From comfort to absolute luxury</p>
        </div>

        <div className="rooms-grid">
          {[
            {
              name: "Standard Room",
              price: "850 MAD",
              desc: "Garden view, double bed, air conditioning",
              img: "/Standard.jpg",
            },
            {
              name: "Deluxe Room",
              price: "1,400 MAD",
              desc: "Panoramic sea view, private terrace",
              img: "/Deluxe.jpg",
            },
            {
              name: "Royal Suite",
              price: "2,800 MAD",
              desc: "Separate lounge, jacuzzi, personalized service",
              img: "/Royale.jpg",
            },
          ].map((room) => (
            <div key={room.name} className="room-card">
              <div className="room-img">
                <img src={room.img} alt={room.name} />
              </div>
              <div className="room-info">
                <h3>{room.name}</h3>
                <p>{room.desc}</p>
                <div className="room-footer">
                  <span className="room-price">
                    From <strong>{room.price}</strong> / night
                  </span>
                  <Link href="/hebergement" className="btn-sm">
                    Book Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── EXPERIENCES ── */}
      <section className="section">
        <div className="section-header">
          <h2>Our Experiences</h2>
          <p>Much more than a stay</p>
        </div>
        <div className="exp-grid">
          {[
            {
              title: "SPA & Hammam",
              link: "/spa",
              img: "/hamam.jpg",
              large: true,
            },
            {
              title: "Aqua Park",
              link: "/activites",
              img: "/aquapark.jpg",
            },
            {
              title: "Restaurants",
              link: "/restaurants",
              img: "/restaurant.jpg",
            },
          ].map((item) => (
            <div
              key={item.title}
              className={`exp-card ${item.large ? "exp-large" : ""}`}
            >
              <div className="exp-img">
                <img src={item.img} alt={item.title} />
              </div>
              <div className="exp-label">
                <h3>{item.title}</h3>
                <Link href={item.link}>Discover →</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section section-gray">
        <div className="section-header">
          <h2>What Our Guests Say</h2>
        </div>
        <div className="reviews-grid">
          {[
            {
              name: "Sophie M.",
              country: "🇫🇷 France",
              text: "An absolutely magical stay. The SPA is incredible and the staff is wonderfully attentive.",
              stars: 5,
            },
            {
              name: "Karim B.",
              country: "🇲🇦 Morocco",
              text: "The Aqua Park is perfect for kids. We will come back every summer without hesitation.",
              stars: 5,
            },
            {
              name: "Laura T.",
              country: "🇪🇸 Spain",
              text: "Exceptional sea view from our suite. The Moroccan breakfast was absolutely delicious.",
              stars: 4,
            },
          ].map((r) => (
            <div key={r.name} className="review-card">
              <div className="stars">
                {"★".repeat(r.stars)}{"☆".repeat(5 - r.stars)}
              </div>
              <p>"{r.text}"</p>
              <div className="reviewer">
                <strong>{r.name}</strong>
                <span>{r.country}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <h2>Ready for an Unforgettable Experience?</h2>
        <p>Book now and take advantage of our exclusive offers</p>
        <Link href="/hebergement" className="btn-primary">Book My Stay</Link>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <h4>✦ Atlas Aqua Sea Hotel</h4>
            <p>4-star hotel in the heart of Morocco.<br />A unique experience awaits you.</p>
          </div>
          <div>
            <h4>Pages</h4>
            <ul>
              {[
                { label: "Accommodations", href: "/hebergement" },
                { label: "Restaurants", href: "/restaurants" },
                { label: "SPA", href: "/spa" },
                { label: "Activities", href: "/activites" },
                { label: "Contact", href: "/contact" },
              ].map((p) => (
                <li key={p.label}>
                  <Link href={p.href}>{p.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <p>📍 Boulevard Mohammed V, Agadir</p>
            <p>📞 +212 5 28 00 00 00</p>
            <p>✉️ contact@atlasaquasea.ma</p>
          </div>
          <div>
            <h4>Hours</h4>
            <p>Reception: 24/7</p>
            <p>SPA: 9:00 AM — 9:00 PM</p>
            <p>Restaurants: 7:00 AM — 11:00 PM</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 Atlas Aqua Sea Hotel. All rights reserved.</p>
        </div>
      </footer>

      {/* ── FLOATING VOICE AGENT BUTTON ── */}
      {/* Fix: Replaced template tag with our verified component */}
      <VoiceAssistant />

    </main>
  );
}