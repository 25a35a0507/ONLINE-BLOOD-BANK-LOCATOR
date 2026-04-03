# 🩸 BloodLink — Real-Time Blood Bank Locator

> India's largest real-time blood bank locator network. Saving lives every day.

---

## 📁 Project Structure

```
bloodlink/
├── index.html          # Main HTML — all pages (Login, Register, App)
├── style.css           # All styles — variables, components, responsive
├── app.js              # All logic — auth, data, map, UI interactions
├── images/
│   ├── logo.svg        # BloodLink brand logo
│   ├── hero-banner.svg # Hero section illustration
│   └── map-preview.svg # Map section thumbnail
└── README.md           # This file
```

---

## 🚀 Getting Started

### Option 1 — Open directly in browser
Just double-click `index.html`. No server required.

### Option 2 — Local dev server (recommended)
```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .

# VS Code — install "Live Server" extension, then click "Go Live"
```
Then open `http://localhost:8080` in your browser.

---

## ✨ Features

### 🔐 Authentication
- **Login** with email/password or social (Google/Facebook)
- **Register** with blood group, city, donor opt-in
- Sessions persist via `localStorage`
- Password strength meter

### 🏠 Home / Hero
- Animated blood drop and pulsing rings
- Real-time search bar with radius filter
- Blood type quick-filter chips (A+, O−, AB+, etc.)
- Stats strip: 1,240+ banks, 48K+ units, 312 cities

### 🏥 Blood Banks
- 6 national blood banks with availability data
- Filter by: All / Government / Private / Hospital / Open Now / 24 Hours
- Cards show distance, hours, rating and per-type availability

### 📍 Kakinada (Andhra Pradesh)
- 8 local blood banks with full details
- Per-bank blood group availability table (✅ / ⚠️ / ❌)
- Blood group overview panel with unit counts
- Summary stats: 12 banks, 3,240 units, 4 open 24/7

### 🗺️ Interactive Map ← **FIXED & UPGRADED**
- **Real Leaflet.js map** centred on Kakinada (16.9891°N, 82.2475°E)
- OpenStreetMap tiles with dark CartoDB theme
- 8 colour-coded markers (red = 24/7, teal = day hours)
- Click any marker for an info popup with full bank details
- **Blood type filter** pills — filter markers by blood group
- **Directions** button opens Google Maps with real GPS coordinates
- Auto-fits bounds to all visible markers

### ℹ️ How It Works
- 4-step visual guide with icons and descriptions
- FAQ accordion (4 questions)
- Impact stats: 1 pint saves 3 lives, every 2s someone needs blood

### 🆘 Emergency
- One-tap hotline button: 1800-180-0000
- Online blood request form
- Email confirmation simulation

---

## 🗺️ Map — Technical Details

The map uses **Leaflet.js v1.9.4** (loaded from CDN):

```html
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
```

**Tile layer:** CartoDB Dark Matter (no API key required)
```
https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png
```

**Blood bank GPS coordinates (Kakinada):**

| Bank | Lat | Lng |
|------|-----|-----|
| GGH Blood Bank | 16.9891 | 82.2475 |
| KIMS Hospital | 16.9802 | 82.2385 |
| Red Cross | 16.9934 | 82.2510 |
| Aditya Hospital | 16.9845 | 82.2560 |
| Lalitha Blood Bank | 16.9762 | 82.2433 |
| Srinivasa Blood Bank | 16.9720 | 82.2620 |
| Ramesh Hospitals | 16.9870 | 82.2310 |
| District Hospital | 17.0012 | 82.2490 |

**Map Functions (in `app.js`):**

| Function | Description |
|---|---|
| `initLeafletMap()` | Creates map, adds markers, builds filter UI |
| `filterMapByBlood(type)` | Shows/hides markers based on blood type |
| `resetMapView()` | Re-fits map to all markers |
| `openGoogleMaps()` | Opens Google Maps to bank's GPS coordinates |
| `createMarkerIcon(color, label)` | SVG custom marker icon |
| `buildPopupHTML(bank)` | Rich popup HTML for each marker |

---

## 🎨 Design System

| Variable | Value | Use |
|---|---|---|
| `--red` | `#E8202E` | Primary actions, badges |
| `--red2` | `#C0152B` | Hover states, gradients |
| `--red3` | `#FF4D5E` | Highlights, links |
| `--amber` | `#FFB300` | Secondary accents |
| `--teal` | `#00BFA5` | Open status indicators |
| `--ink` | `#1A0A0D` | Body text |
| `--muted` | `#6B4E55` | Secondary text |
| `--cream` | `#FFF8F0` | App background |

**Fonts:** Playfair Display (headings) + DM Sans (body) via Google Fonts

---

## 📦 External Dependencies

| Library | Version | Purpose |
|---|---|---|
| Leaflet.js | 1.9.4 | Interactive map |
| CartoDB Tiles | — | Dark map tiles (no key) |
| Google Fonts | — | Playfair Display, DM Sans |

All loaded from CDN — no `npm install` required.

---

## 🔧 Customisation

### Add a new blood bank to the map
In `app.js`, add an entry to `KAK_BANKS`:
```js
{
  id: 'k9',
  name: 'New Hospital Blood Bank',
  type: 'Private',
  phone: '0884-XXXXXXX',
  address: 'Your Address, Kakinada',
  area: 'Area Name',
  status: 'open',       // 'open' | 'open24' | 'closed'
  hours: '9AM – 6PM',
  dist: '3.0 km',
  rating: '4.5',
  lat: 16.9XXX,         // Real GPS latitude
  lng: 82.2XXX,         // Real GPS longitude
  avail: { 'A+':'y', 'A−':'l', 'B+':'y', 'B−':'n', 'O+':'y', 'O−':'y', 'AB+':'l', 'AB−':'n' },
  units: { A: 60, B: 50, O: 80, AB: 30 }
}
```

### Change the map centre / default city
In `app.js`, update `KAKINADA_CENTER` in `initLeafletMap()`:
```js
const KAKINADA_CENTER = [YOUR_LAT, YOUR_LNG];
```

### Connect to a real backend
Replace the `DB` object in `app.js` with API calls to your backend. The function signatures (`loginUser`, `registerUser`, etc.) can remain the same.

---

## 📱 Responsive Breakpoints

| Breakpoint | Changes |
|---|---|
| `< 900px` | Auth left panel hidden; map sidebar hidden; steps 2-col |
| `< 600px` | Summary cards 2-col; blood overview 4-col; nav tabs hidden |

---

## 📄 License

MIT — Free to use, modify and distribute.

---

*Made with ❤️ for BloodLink — saving lives, one pint at a time.*
