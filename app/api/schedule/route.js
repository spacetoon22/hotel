// app/api/schedule/route.js

export async function GET() {
  const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRYER8262p9_EHmfd9sd25TnilduR2aOe5c7s2KeMJW5g2bwV74_z8IIrU6SwB-8uwi2hRK5bhQ_G5J/pub?output=csv";

  const res = await fetch(SHEET_URL, { cache: "no-store" });
  const csv = await res.text();

  // Parse CSV into objects
  const lines = csv.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());

  const events = lines.slice(1).map(line => {
    const values = line.split(",").map(v => v.trim());
    const obj = {};
    headers.forEach((h, i) => obj[h] = values[i] || "");
    return obj;
  });

  // Separate by type
  const grouped = {
    events:      events.filter(e => e.Type === "Event"),
    restaurants: events.filter(e => e.Type === "Restaurant"),
    activities:  events.filter(e => e.Type === "Activity"),
  };

  return Response.json(grouped);
}