/* ════════════════════════════════════════════════
   BLOODLINK — app.js
   All application logic including real Leaflet map
════════════════════════════════════════════════ */

/* ══════════════════════
   BACKEND SIMULATION
══════════════════════ */
const DB = {
  users: JSON.parse(localStorage.getItem('bl_users') || '[]'),
  currentUser: JSON.parse(localStorage.getItem('bl_current') || 'null'),

  registerUser(data) {
    if (this.users.find(u => u.email === data.email)) return { ok: false, msg: 'Email already registered.' };
    this.users.push(data);
    localStorage.setItem('bl_users', JSON.stringify(this.users));
    return { ok: true };
  },
  loginUser(email, pass) {
    const u = this.users.find(u => u.email === email && u.password === pass);
    if (!u) return { ok: false, msg: 'Invalid email or password.' };
    this.currentUser = u;
    localStorage.setItem('bl_current', JSON.stringify(u));
    return { ok: true, user: u };
  },
  logout() {
    this.currentUser = null;
    localStorage.removeItem('bl_current');
  },
  sendEmail(to, subject, body) {
    console.log(`📧 EMAIL → ${to}\nSubject: ${subject}\n${body}`);
    return true;
  }
};

/* ══════════════════════
   DATA
══════════════════════ */
const BANKS = [
  { id: 'b1', name: 'City Central Blood Bank', type: 'Government', color: 'r', status: 'open24', addr: '14 MG Road, Mumbai – 400001', phone: '+91 22 2670 1234', dist: '1.2 km', hours: '24/7', rating: '4.7', avail: { 'A+': 'y', 'A−': 'l', 'B+': 'y', 'B−': 'n', 'O+': 'y', 'O−': 'y', 'AB+': 'l', 'AB−': 'n' } },
  { id: 'b2', name: 'Apollo Hospital Blood Centre', type: 'Private', color: 'o', status: 'open', addr: 'Greams Road, Chennai – 600006', phone: '+91 44 2829 3333', dist: '2.8 km', hours: '8AM–10PM', rating: '4.9', avail: { 'A+': 'y', 'A−': 'y', 'B+': 'l', 'B−': 'y', 'O+': 'y', 'O−': 'l', 'AB+': 'y', 'AB−': 'y' } },
  { id: 'b3', name: 'AIIMS Blood Transfusion Dept.', type: 'Hospital', color: 't', status: 'open24', addr: 'Ansari Nagar, New Delhi – 110029', phone: '+91 11 2658 8500', dist: '4.1 km', hours: '24/7', rating: '4.8', avail: { 'A+': 'y', 'A−': 'y', 'B+': 'y', 'B−': 'l', 'O+': 'l', 'O−': 'y', 'AB+': 'y', 'AB−': 'l' } },
  { id: 'b4', name: 'Indian Red Cross Blood Bank', type: 'NGO', color: 'p', status: 'open', addr: 'Red Cross Road, New Delhi – 110001', phone: '+91 11 2371 6441', dist: '5.6 km', hours: '9AM–6PM', rating: '4.6', avail: { 'A+': 'l', 'A−': 'y', 'B+': 'y', 'B−': 'y', 'O+': 'y', 'O−': 'l', 'AB+': 'n', 'AB−': 'y' } },
  { id: 'b5', name: 'Lilavati Hospital Blood Bank', type: 'Private', color: 'r', status: 'open24', addr: 'Bandra West, Mumbai – 400050', phone: '+91 22 2675 1000', dist: '6.3 km', hours: '24/7', rating: '4.5', avail: { 'A+': 'y', 'A−': 'l', 'B+': 'y', 'B−': 'y', 'O+': 'l', 'O−': 'n', 'AB+': 'y', 'AB−': 'y' } },
  { id: 'b6', name: 'CMC Vellore Blood Bank', type: 'Hospital', color: 'o', status: 'open', addr: 'Ida Scudder Road, Vellore – 632004', phone: '+91 416 228 1000', dist: '8.0 km', hours: '8AM–8PM', rating: '4.7', avail: { 'A+': 'y', 'A−': 'y', 'B+': 'n', 'B−': 'l', 'O+': 'y', 'O−': 'y', 'AB+': 'l', 'AB−': 'y' } },
];

/**
 * KAK_BANKS — Kakinada blood bank data with real GPS coordinates
 * lat/lng sourced from approximate real locations in Kakinada, Andhra Pradesh
 */
const KAK_BANKS = [
  {
    id: 'k1', name: 'Government General Hospital (GGH) Blood Bank', type: 'Government',
    phone: '0884-2362244', address: 'Hospital Road, Kakinada – 533001', area: 'Central Kakinada',
    status: 'open24', hours: '24/7 (Emergency)', dist: '0.8 km', rating: '4.6',
    lat: 16.9891, lng: 82.2475,
    avail: { 'A+': 'y', 'A−': 'y', 'B+': 'y', 'B−': 'l', 'O+': 'y', 'O−': 'y', 'AB+': 'l', 'AB−': 'n' },
    units: { A: 120, B: 95, O: 140, AB: 35 }
  },
  {
    id: 'k2', name: 'KIMS Hospital Blood Bank', type: 'Private',
    phone: '0884-2364545', address: 'Srinagar Colony, Kakinada – 533003', area: 'Srinagar Colony',
    status: 'open24', hours: '24 Hours', dist: '2.1 km', rating: '4.8',
    lat: 16.9802, lng: 82.2385,
    avail: { 'A+': 'y', 'A−': 'l', 'B+': 'y', 'B−': 'y', 'O+': 'y', 'O−': 'l', 'AB+': 'y', 'AB−': 'y' },
    units: { A: 85, B: 110, O: 95, AB: 60 }
  },
  {
    id: 'k3', name: 'Indian Red Cross Society Blood Bank', type: 'NGO',
    phone: '0884-2363556', address: 'Main Road, Kakinada – 533001', area: 'Town Center',
    status: 'open', hours: '9AM – 6PM (Mon–Sat)', dist: '1.4 km', rating: '4.7',
    lat: 16.9934, lng: 82.2510,
    avail: { 'A+': 'y', 'A−': 'y', 'B+': 'l', 'B−': 'y', 'O+': 'y', 'O−': 'y', 'AB+': 'y', 'AB−': 'l' },
    units: { A: 70, B: 55, O: 80, AB: 45 }
  },
  {
    id: 'k4', name: 'Aditya Super Specialty Hospital', type: 'Hospital',
    phone: '0884-2301234', address: 'Beside RTC Bus Stand, Kakinada – 533001', area: 'Bus Stand Area',
    status: 'open24', hours: '24/7', dist: '3.2 km', rating: '4.5',
    lat: 16.9845, lng: 82.2560,
    avail: { 'A+': 'l', 'A−': 'n', 'B+': 'y', 'B−': 'l', 'O+': 'y', 'O−': 'y', 'AB+': 'l', 'AB−': 'y' },
    units: { A: 40, B: 75, O: 90, AB: 55 }
  },
  {
    id: 'k5', name: 'Lalitha Blood Bank & Diagnostics', type: 'Private',
    phone: '0884-2378900', address: 'CBM Road, Kakinada – 533003', area: 'CBM Compound',
    status: 'open', hours: '8AM – 9PM', dist: '4.0 km', rating: '4.4',
    lat: 16.9762, lng: 82.2433,
    avail: { 'A+': 'y', 'A−': 'y', 'B+': 'y', 'B−': 'n', 'O+': 'l', 'O−': 'n', 'AB+': 'y', 'AB−': 'y' },
    units: { A: 55, B: 65, O: 45, AB: 40 }
  },
  {
    id: 'k6', name: 'Srinivasa Blood Bank', type: 'Private',
    phone: '0884-2345678', address: 'Jagannaickpur, Kakinada – 533005', area: 'Jagannaickpur',
    status: 'open', hours: '7AM – 9PM', dist: '5.1 km', rating: '4.3',
    lat: 16.9720, lng: 82.2620,
    avail: { 'A+': 'y', 'A−': 'l', 'B+': 'y', 'B−': 'y', 'O+': 'y', 'O−': 'l', 'AB+': 'n', 'AB−': 'l' },
    units: { A: 60, B: 70, O: 80, AB: 20 }
  },
  {
    id: 'k7', name: 'Ramesh Hospitals Blood Bank', type: 'Hospital',
    phone: '0884-2393939', address: 'Main Road, Kakinada – 533004', area: 'Ramaraopet',
    status: 'open24', hours: '24 Hours', dist: '3.8 km', rating: '4.6',
    lat: 16.9870, lng: 82.2310,
    avail: { 'A+': 'y', 'A−': 'y', 'B+': 'y', 'B−': 'y', 'O+': 'y', 'O−': 'y', 'AB+': 'y', 'AB−': 'y' },
    units: { A: 90, B: 85, O: 110, AB: 70 }
  },
  {
    id: 'k8', name: 'Kakinada District Hospital Blood Centre', type: 'Government',
    phone: '0884-2371122', address: 'Jawaharlal St, Kakinada – 533001', area: 'District Centre',
    status: 'open', hours: '8AM – 8PM', dist: '1.9 km', rating: '4.5',
    lat: 17.0012, lng: 82.2490,
    avail: { 'A+': 'l', 'A−': 'n', 'B+': 'l', 'B−': 'n', 'O+': 'y', 'O−': 'l', 'AB+': 'n', 'AB−': 'n' },
    units: { A: 30, B: 35, O: 60, AB: 15 }
  },
];

const KAK_BLOOD_OVERVIEW = {
  'A+': { status: 'y', units: 430 },
  'A−': { status: 'l', units: 145 },
  'B+': { status: 'y', units: 495 },
  'B−': { status: 'l', units: 195 },
  'O+': { status: 'y', units: 620 },
  'O−': { status: 'y', units: 285 },
  'AB+': { status: 'l', units: 265 },
  'AB−': { status: 'l', units: 175 },
};

const FAQS = [
  { q: 'Is BloodLink free to use?', a: 'Yes, completely free for all users. We are a public health initiative.' },
  { q: 'How accurate is the blood availability data?', a: 'Data is updated every 15 minutes directly from registered blood banks.' },
  { q: 'Can I donate blood through BloodLink?', a: 'Register as a donor and we connect you with nearby banks and camps.' },
  { q: 'What if I need blood urgently at night?', a: 'Use our 24/7 emergency hotline or submit an online request — we respond in under 15 minutes.' },
];

const statusL = { open: 'Open', open24: '24/7', closed: 'Closed' };
const statusC = { open: 'bdge-open', open24: 'bdge-24', closed: 'bdge-cls' };

/* ══════════════════════
   PAGE NAVIGATION
══════════════════════ */
let currentPage = 'loginPage';
function goTo(pageId) {
  const pages = ['loginPage', 'registerPage', 'mainApp'];
  const cur = document.getElementById(currentPage);
  const nxt = document.getElementById(pageId);
  const ci = pages.indexOf(currentPage);
  const ni = pages.indexOf(pageId);
  cur.classList.remove('active');
  cur.classList.add(ni > ci ? 'hidden-left' : 'hidden-right');
  nxt.classList.remove('hidden-left', 'hidden-right');
  nxt.classList.add('active');
  currentPage = pageId;
}

/* ══════════════════════
   HORIZONTAL SCROLL
══════════════════════ */
let curHPage = 0;

function scrollToHPage(idx, tabEl) {
  const sc = document.getElementById('hscroll');
  const w = sc.clientWidth;
  sc.scrollTo({ left: idx * w, behavior: 'smooth' });
  curHPage = idx;
  updateDots(idx);
  if (tabEl) {
    document.querySelectorAll('.mtab').forEach(t => t.classList.remove('active'));
    tabEl.classList.add('active');
  } else {
    document.querySelectorAll('.mtab').forEach((t, i) => {
      t.classList.toggle('active', i === idx);
    });
  }
  // Invalidate map size when navigating to map tab
  if (idx === 3 && leafletMap) {
    setTimeout(() => leafletMap.invalidateSize(), 320);
  }
}

function updateDots(idx) {
  document.querySelectorAll('.pdot').forEach((d, i) => d.classList.toggle('active', i === idx));
}

/* ══════════════════════
   TOAST
══════════════════════ */
let toastTimer;
function showToast(icon, title, msg) {
  clearTimeout(toastTimer);
  document.getElementById('toastIcon').textContent = icon;
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastMsg').textContent = msg;
  document.getElementById('toast').classList.add('show');
  toastTimer = setTimeout(() => document.getElementById('toast').classList.remove('show'), 4000);
}

/* ══════════════════════
   AUTH LOGIC
══════════════════════ */
function togglePass(id, btn) {
  const inp = document.getElementById(id);
  if (inp.type === 'password') { inp.type = 'text'; btn.textContent = '🙈'; }
  else { inp.type = 'password'; btn.textContent = '👁️'; }
}

function socialLogin(provider) {
  showToast('🌐', `${provider} Login`, 'Redirecting to ' + provider + '…');
  setTimeout(() => {
    DB.currentUser = { firstName: 'User', lastName: '', email: `user@${provider.toLowerCase()}.com`, city: 'Kakinada', blood: 'O+' };
    localStorage.setItem('bl_current', JSON.stringify(DB.currentUser));
    applyUser(DB.currentUser);
    goTo('mainApp');
    initApp();
  }, 1200);
}

function checkStrength(val) {
  const fill = document.getElementById('strengthFill');
  let score = 0;
  if (val.length >= 8) score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const colors = ['#EF4444', '#F97316', '#EAB308', '#22C55E'];
  const widths = ['25%', '50%', '75%', '100%'];
  fill.style.width = val ? widths[score - 1] || '10%' : '0';
  fill.style.background = val ? colors[score - 1] || '#EF4444' : 'transparent';
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value;
  if (!email || !pass) { showToast('⚠️', 'Missing Fields', 'Please enter email and password.'); return; }
  const res = DB.loginUser(email, pass);
  if (!res.ok) { showToast('❌', 'Login Failed', res.msg); return; }
  applyUser(res.user);
  showToast('✅', 'Welcome Back!', `Signed in as ${res.user.firstName}`);
  setTimeout(() => { goTo('mainApp'); initApp(); }, 800);
}

function doRegister() {
  const first = document.getElementById('regFirst').value.trim();
  const last = document.getElementById('regLast').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const phone = document.getElementById('regPhone').value.trim();
  const blood = document.getElementById('regBlood').value;
  const city = document.getElementById('regCity').value;
  const pass = document.getElementById('regPass').value;
  const terms = document.getElementById('chkTerms').checked;
  if (!first || !email || !pass || !blood || !city) { showToast('⚠️', 'Missing Fields', 'Please fill all required fields.'); return; }
  if (!terms) { showToast('⚠️', 'Terms Required', 'Please accept the Terms of Service.'); return; }
  if (pass.length < 8) { showToast('⚠️', 'Weak Password', 'Password must be at least 8 characters.'); return; }
  const res = DB.registerUser({ firstName: first, lastName: last, email, phone, blood, city, password: pass });
  if (!res.ok) { showToast('❌', 'Registration Failed', res.msg); return; }
  DB.loginUser(email, pass);
  applyUser(DB.currentUser);
  showToast('🎉', 'Account Created!', `Welcome to BloodLink, ${first}!`);
  setTimeout(() => { goTo('mainApp'); initApp(); }, 800);
}

function applyUser(user) {
  const name = `${user.firstName} ${user.lastName || ''}`.trim();
  document.getElementById('userNameDisplay').textContent = name;
  document.getElementById('userAvatarDisp').textContent = name.charAt(0).toUpperCase();
}

function doLogout() {
  DB.logout();
  goTo('loginPage');
  showToast('👋', 'Logged Out', 'See you soon!');
}

/* ══════════════════════
   APP INIT
══════════════════════ */
function initApp() {
  renderBanks(BANKS);
  renderKakinada();
  renderBloodOverview();
  renderFAQ();
  initLeafletMap();
}

/* ══════════════════════
   BLOOD BANKS RENDER
══════════════════════ */
function renderBanks(list) {
  document.getElementById('banksGrid').innerHTML = list.map(b => `
    <div class="bcard" onclick="openModal('${b.id}')">
      <div class="bcard-bar ${b.color}"></div>
      <div class="bcard-body">
        <div class="bcard-top">
          <div class="bcard-ico bico-${b.color}">🏥</div>
          <span class="bdge ${statusC[b.status]}">${statusL[b.status]}</span>
        </div>
        <div class="bcard-name">${b.name}</div>
        <div class="bcard-addr">${b.addr}</div>
        <div class="bavail">${Object.entries(b.avail).map(([t, v]) => `<span class="apill ${v}">${t}</span>`).join('')}</div>
        <div class="bcard-foot">
          <span class="bdist">📍 ${b.dist}</span>
          <div class="bbtns">
            <button class="btn-xs o" onclick="event.stopPropagation();showToast('📞','Calling…','${b.name}')">📞 Call</button>
            <button class="btn-xs p" onclick="event.stopPropagation();openModal('${b.id}')">Details</button>
          </div>
        </div>
      </div>
    </div>`).join('');
}

function ftabFilter(el, f) {
  document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  if (f === 'all') { renderBanks(BANKS); return; }
  if (f === 'open') { renderBanks(BANKS.filter(b => b.status !== 'closed')); return; }
  if (f === '24hr') { renderBanks(BANKS.filter(b => b.status === 'open24')); return; }
  renderBanks(BANKS.filter(b => b.type.toLowerCase() === f.toLowerCase()));
}

function filterBtype(el, t) {
  document.querySelectorAll('.bchip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  if (t === 'all') { renderBanks(BANKS); scrollToHPage(1, null); return; }
  renderBanks(BANKS.filter(b => b.avail[t] === 'y' || b.avail[t] === 'l'));
  scrollToHPage(1, null);
}

function mainDoSearch() {
  const q = document.getElementById('mainSearch').value.toLowerCase().trim();
  if (!q) { renderBanks(BANKS); scrollToHPage(1, null); return; }
  if (q.includes('kakinada')) { scrollToHPage(2, null); return; }
  const r = BANKS.filter(b => b.name.toLowerCase().includes(q) || b.addr.toLowerCase().includes(q) || b.type.toLowerCase().includes(q));
  renderBanks(r.length ? r : BANKS);
  scrollToHPage(1, null);
}

/* ══════════════════════
   KAKINADA DATA
══════════════════════ */
function renderKakinada() {
  document.getElementById('kakGrid').innerHTML = KAK_BANKS.map(b => `
    <div class="kcard" onclick="openModal('${b.id}')">
      <div class="kcard-head">
        <div class="kcard-ico">🏥</div>
        <div class="kcard-info">
          <h3>${b.name}</h3>
          <div class="ktype">${b.type} • ${b.area}</div>
        </div>
        <div class="kcard-status"><span class="bdge ${b.status === 'open24' ? 'bdge-24' : b.status === 'open' ? 'bdge-open' : 'bdge-cls'}">${statusL[b.status]}</span></div>
      </div>
      <div class="kcard-body">
        <div class="kinfo-row"><span class="kinfo-icon">📍</span><div><div class="kinfo-text">${b.address}</div></div></div>
        <div class="kinfo-row"><span class="kinfo-icon">📞</span><div><div class="kinfo-text"><strong>${b.phone}</strong></div></div></div>
        <div class="kinfo-row"><span class="kinfo-icon">🕐</span><div><div class="kinfo-text">${b.hours}</div></div></div>
        <table class="blood-table">
          <tr>${Object.keys(b.avail).map(t => `<th>${t}</th>`).join('')}</tr>
          <tr>${Object.entries(b.avail).map(([t, v]) => `<td><span class="btag ${v}">${v === 'y' ? '✅' : v === 'l' ? '⚠️' : '❌'}</span></td>`).join('')}</tr>
        </table>
      </div>
      <div class="kcard-foot">
        <button class="btn-kk c" onclick="event.stopPropagation();showToast('📞','Calling ${b.name.split(' ')[0]}…','${b.phone}')">📞 ${b.phone}</button>
        <button class="btn-kk d" onclick="event.stopPropagation();openModal('${b.id}')">Full Details</button>
      </div>
    </div>`).join('');
}

function renderBloodOverview() {
  document.getElementById('kakBloodOverview').innerHTML = Object.entries(KAK_BLOOD_OVERVIEW).map(([t, d]) => `
    <div class="bo-item" style="background:${d.status === 'y' ? '#FFF0F2' : d.status === 'l' ? '#FFFBEB' : '#F9FAFB'}">
      <div class="bo-type ${d.status}">${t}</div>
      <div class="bo-units">${d.units} units</div>
      <div class="bo-bar ${d.status}" style="width:${Math.min(100, (d.units / 700) * 100)}%"></div>
    </div>`).join('');
}

/* ══════════════════════
   FAQ
══════════════════════ */
function renderFAQ() {
  const el = document.getElementById('faqList');
  if (!el) return;
  el.innerHTML = FAQS.map((f, i) => `
    <div style="border:1.5px solid #F0E8EA;border-radius:14px;margin-bottom:10px;overflow:hidden">
      <div style="padding:14px 18px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;font-weight:600;color:var(--ink)" onclick="toggleFaq(${i})">
        <span>${f.q}</span><span id="faqarr${i}">+</span>
      </div>
      <div id="faqans${i}" style="display:none;padding:0 18px 14px;color:var(--muted);font-size:.88rem;line-height:1.6">${f.a}</div>
    </div>`).join('');
}
function toggleFaq(i) {
  const a = document.getElementById('faqans' + i);
  const arr = document.getElementById('faqarr' + i);
  const open = a.style.display === 'block';
  a.style.display = open ? 'none' : 'block';
  arr.textContent = open ? '+' : '−';
}

/* ══════════════════════
   MODALS
══════════════════════ */
let _currentModalBank = null;

function openModal(id) {
  const b = [...BANKS, ...KAK_BANKS].find(x => x.id === id);
  if (!b) return;
  _currentModalBank = b;
  document.getElementById('mTitle').textContent = b.name;
  document.getElementById('mSub').textContent = `${b.type} • ${statusL[b.status]}`;
  document.getElementById('mBody').innerHTML = `
    <div class="drow"><div class="dico">📍</div><div><div class="dlbl">Address</div><div class="dval">${b.addr || b.address}</div></div></div>
    <div class="drow"><div class="dico">📞</div><div><div class="dlbl">Phone</div><div class="dval">${b.phone}</div></div></div>
    <div class="drow"><div class="dico">🕐</div><div><div class="dlbl">Hours</div><div class="dval">${b.hours}</div></div></div>
    <div class="drow"><div class="dico">📏</div><div><div class="dlbl">Distance</div><div class="dval">${b.dist} from your location</div></div></div>
    <div class="drow"><div class="dico">⭐</div><div><div class="dlbl">Rating</div><div class="dval">${b.rating} / 5.0</div></div></div>
    <div class="drow"><div class="dico">🩸</div><div><div class="dlbl">Blood Availability</div><div class="bavail" style="margin-top:6px">${Object.entries(b.avail).map(([t, v]) => `<span class="apill ${v}">${t}</span>`).join('')}</div></div></div>`;
  document.getElementById('modalOv').classList.add('open');
}

function openKakModal(id) { openModal(id); }
function closeModal() {
  document.getElementById('modalOv').classList.remove('open');
  _currentModalBank = null;
}
function closeModalOut(e) { if (e.target === document.getElementById('modalOv')) closeModal(); }

function openGoogleMaps() {
  if (!_currentModalBank) return;
  const b = _currentModalBank;
  const query = encodeURIComponent(b.addr || b.address);
  if (b.lat && b.lng) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`, '_blank');
  } else {
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  }
  showToast('🧭', 'Opening Maps', 'Launching Google Maps for directions…');
}

/* ══════════════════════
   EMERGENCY
══════════════════════ */
function submitEmergency() {
  const name = document.getElementById('emgName').value.trim();
  const phone = document.getElementById('emgPhone').value.trim();
  const blood = document.getElementById('emgBlood').value;
  const city = document.getElementById('emgCity').value.trim();
  if (!name || !phone || !blood || !city) { showToast('⚠️', 'Fill All Fields', 'Please complete the emergency form.'); return; }
  showToast('🚨', 'Emergency Request Sent!', `Searching for ${blood} blood near ${city}. You'll be contacted in <10 min.`);
  if (DB.currentUser) {
    DB.sendEmail(DB.currentUser.email, '🚨 Emergency Request Received', `Your emergency blood request for ${blood} in ${city} has been received.`);
    setTimeout(() => showToast('📧', 'Email Confirmed', `Emergency confirmation sent to ${DB.currentUser.email}`), 2500);
  }
  ['emgName', 'emgPhone', 'emgCity', 'emgNotes'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('emgBlood').value = '';
}

/* ══════════════════════════════════════
   LEAFLET MAP — REAL INTERACTIVE MAP
══════════════════════════════════════ */
let leafletMap = null;
let mapMarkers = [];
let activeFilter = 'all';

/**
 * Returns a colored SVG circle marker icon for Leaflet
 * color is based on bank status
 */
function getBankMarkerColor(bank) {
  if (bank.status === 'open24') return '#E8202E';   // red — 24/7
  if (bank.status === 'open') return '#00BFA5';      // teal — day hours
  return '#9CA3AF';                                  // grey — closed
}

function createMarkerIcon(color, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="44" height="54" viewBox="0 0 44 54">
      <defs>
        <filter id="sh" x="-30%" y="-20%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="rgba(0,0,0,0.4)"/>
        </filter>
      </defs>
      <circle cx="22" cy="22" r="18" fill="${color}" filter="url(#sh)"/>
      <circle cx="22" cy="22" r="14" fill="white" opacity="0.25"/>
      <text x="22" y="28" text-anchor="middle" font-size="9" font-weight="700"
            font-family="sans-serif" fill="white">${label}</text>
      <polygon points="22,44 14,32 30,32" fill="${color}" filter="url(#sh)"/>
    </svg>`;
  return L.divIcon({
    className: '',
    html: svg,
    iconSize: [44, 54],
    iconAnchor: [22, 54],
    popupAnchor: [0, -56],
  });
}

function buildPopupHTML(bank) {
  const availHTML = Object.entries(bank.avail)
    .map(([t, v]) => `<span class="apill ${v}" style="font-size:.65rem;padding:2px 6px">${t}</span>`)
    .join('');
  const statusBadge = `<span class="bdge ${statusC[bank.status]}" style="font-size:.65rem">${statusL[bank.status]}</span>`;
  return `
    <div class="bl-popup">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">
        <div class="bl-popup-name" style="max-width:160px">${bank.name}</div>
        ${statusBadge}
      </div>
      <div class="bl-popup-type">${bank.type} • ${bank.area || ''}</div>
      <div class="bl-popup-info">
        📍 ${bank.address || bank.addr}<br/>
        📞 ${bank.phone}<br/>
        🕐 ${bank.hours}<br/>
        ⭐ ${bank.rating} / 5.0
      </div>
      <div class="bl-popup-avail">${availHTML}</div>
      <button class="bl-popup-btn" onclick="openModal('${bank.id}')">📋 View Full Details</button>
    </div>`;
}

function initLeafletMap() {
  if (leafletMap) return; // Don't re-init

  // Kakinada center coordinates
  const KAKINADA_CENTER = [16.9891, 82.2475];

  leafletMap = L.map('leafletMap', {
    center: KAKINADA_CENTER,
    zoom: 13,
    zoomControl: true,
    attributionControl: true,
  });

  // Dark-themed tile layer (CartoDB Dark Matter)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 19
  }).addTo(leafletMap);

  // Add markers for all KAK_BANKS
  KAK_BANKS.forEach(bank => {
    const color = getBankMarkerColor(bank);
    // Pick the most available blood type label for the marker
    const topType = Object.entries(bank.avail).find(([, v]) => v === 'y');
    const label = topType ? topType[0] : '🩸';
    const icon = createMarkerIcon(color, label);

    const marker = L.marker([bank.lat, bank.lng], { icon })
      .addTo(leafletMap)
      .bindPopup(buildPopupHTML(bank), {
        maxWidth: 280,
        minWidth: 240,
        closeButton: true,
        className: 'bl-leaflet-popup'
      });

    marker._bankData = bank;
    mapMarkers.push(marker);
  });

  // Build filter pills in sidebar
  buildMapFilterPills();

  // Fit map to all markers
  const group = L.featureGroup(mapMarkers);
  leafletMap.fitBounds(group.getBounds().pad(0.15));
}

function buildMapFilterPills() {
  const container = document.getElementById('mapFilterBtns');
  if (!container) return;
  const types = ['all', 'A+', 'A−', 'B+', 'B−', 'O+', 'O−', 'AB+', 'AB−'];
  container.innerHTML = types.map(t => `
    <button class="map-filter-pill${t === 'all' ? ' active' : ''}"
            onclick="filterMapByBlood('${t}', this)">${t === 'all' ? 'All' : t}</button>
  `).join('');
}

function filterMapByBlood(bloodType, el) {
  activeFilter = bloodType;
  document.querySelectorAll('.map-filter-pill').forEach(p => p.classList.remove('active'));
  if (el) el.classList.add('active');

  mapMarkers.forEach(marker => {
    const bank = marker._bankData;
    if (!bank) return;
    if (bloodType === 'all') {
      marker.addTo(leafletMap);
    } else {
      const status = bank.avail[bloodType];
      if (status === 'y' || status === 'l') {
        marker.addTo(leafletMap);
      } else {
        marker.remove();
      }
    }
  });

  // Fit to visible markers
  const visible = mapMarkers.filter(m => leafletMap.hasLayer(m));
  if (visible.length > 0) {
    const group = L.featureGroup(visible);
    leafletMap.fitBounds(group.getBounds().pad(0.2));
  }
}

function resetMapView() {
  if (!leafletMap) return;
  filterMapByBlood('all', document.querySelector('.map-filter-pill'));
  const group = L.featureGroup(mapMarkers);
  leafletMap.fitBounds(group.getBounds().pad(0.15));
  showToast('🗺️', 'Map Reset', 'Showing all blood banks in Kakinada.');
}

/* ══════════════════════
   BOOT
══════════════════════ */
window.addEventListener('DOMContentLoaded', () => {
  // Sync scroll dots on manual scroll
  const sc = document.getElementById('hscroll');
  if (sc) sc.addEventListener('scroll', () => {
    const idx = Math.round(sc.scrollLeft / sc.clientWidth);
    if (idx !== curHPage) {
      curHPage = idx;
      updateDots(idx);
      document.querySelectorAll('.mtab').forEach((t, i) => t.classList.toggle('active', i === idx));
      if (idx === 3 && leafletMap) {
        setTimeout(() => leafletMap.invalidateSize(), 320);
      }
    }
  }, { passive: true });

  renderFAQ();

  // Auto-login if session exists
  if (DB.currentUser) {
    applyUser(DB.currentUser);
    goTo('mainApp');
    initApp();
  }
});
