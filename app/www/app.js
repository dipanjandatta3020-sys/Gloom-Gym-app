/* ============================================================
   GLOOM GYM APP — Full Client Management + PDF + Drafts
   Firebase Auth + Firestore + jsPDF + localStorage
   ============================================================ */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";
import * as db from './db.js';

const firebaseConfig = {
  apiKey: "AIzaSyBEJa-qUwWdawRbmcNiOMS_s_4CxR-E1gM",
  authDomain: "trainers-by-gloom.firebaseapp.com",
  projectId: "trainers-by-gloom",
  storageBucket: "trainers-by-gloom.firebasestorage.app",
  messagingSenderId: "567951662724",
  appId: "1:567951662724:web:df69a1f4086b02cc062cd1",
  measurementId: "G-XMQQDHZC6K"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ── DOM ─────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const el = {
  auth: $('auth-container'), app: $('app'),
  authForm: $('auth-form'), authEmail: $('auth-email'), authPass: $('auth-password'),
  authError: $('auth-error'), authBtn: $('auth-submit-btn'),
  authToggleBtn: $('auth-toggle-btn'), authToggleText: $('auth-toggle-text'),
  profName: $('profile-user-name'), profEmail: $('profile-user-email'),
  logoutBtn: $('logout-btn'),

  clientList: $('client-list'), clientEmpty: $('client-list-empty'),
  workoutList: $('workout-list'), workoutEmpty: $('workout-list-empty'),
  dietList: $('diet-list'), dietEmpty: $('diet-list-empty'),

  modal: $('modal-overlay'), modalTitle: $('modal-title'),
  modalBody: $('modal-body'), modalForm: $('modal-form'),
  modalError: $('modal-error'), modalClose: $('modal-close'),
  modalActions: $('modal-actions'), stepDots: $('step-dots'),

  detailName: $('detail-client-name'), detailHero: $('detail-hero'),
  detailTimeline: $('detail-timeline'), detailTimelineEmpty: $('detail-timeline-empty'),
  btnBack: $('btn-back-clients'), btnDeleteClient: $('btn-delete-client'),

  addClient: $('btn-add-client'),
  addExercise: $('btn-create-exercise'), addDiet: $('btn-create-diet'),
  detailAddWorkout: $('btn-add-workout-detail'), detailAddDiet: $('btn-add-diet-detail'),
  btn3dot: $('btn-3dot-menu'),

  ctxOverlay: $('ctx-overlay'), ctxMenu: $('ctx-menu'),
  dotOverlay: $('dot-menu-overlay')
};
const screens = document.querySelectorAll('.screen');
const tabs = document.querySelectorAll('.nav-tab');

// ── State ───────────────────────────────────────────────────────
const S = {
  uid: null,
  clients: null, workouts: null, diets: null,
  activeTab: 'clients', activeClientId: null,
  showArchived: false, sortBy: 'recent',
  modalType: null, modalStep: 0, modalSelectedClient: null,
  ctxTarget: null, ctxType: null
};


// ═══════════════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════════════
let isSignUp = false;
el.authToggleBtn.onclick = () => {
  isSignUp = !isSignUp;
  el.authError.textContent = '';
  el.authBtn.textContent = isSignUp ? 'Sign Up' : 'Log In';
  el.authToggleText.textContent = isSignUp ? 'Already have an account?' : "Don't have an account?";
  el.authToggleBtn.textContent = isSignUp ? 'Log In' : 'Sign Up';
};
el.authForm.onsubmit = async e => {
  e.preventDefault();
  el.authError.textContent = ''; el.authBtn.disabled = true;
  try {
    if (isSignUp) {
      const c = await createUserWithEmailAndPassword(auth, el.authEmail.value.trim(), el.authPass.value);
      await db.saveUserProfile(c.user.uid, c.user.email);
    } else {
      await signInWithEmailAndPassword(auth, el.authEmail.value.trim(), el.authPass.value);
    }
  } catch (err) {
    el.authBtn.disabled = false;
    el.authError.textContent = friendlyErr(err.code);
  }
};
el.logoutBtn.onclick = () => signOut(auth);

onAuthStateChanged(auth, user => {
  if (user) {
    S.uid = user.uid;
    el.auth.style.display = 'none'; el.app.style.display = '';
    el.profName.textContent = user.displayName || user.email.split('@')[0];
    el.profEmail.textContent = user.email;
    el.authForm.reset(); el.authError.textContent = ''; el.authBtn.disabled = false;
    initProfile();
    switchTab('clients');
  } else {
    S.uid = null; S.clients = null; S.workouts = null; S.diets = null;
    el.auth.style.display = ''; el.app.style.display = 'none';
  }
});

function friendlyErr(c) {
  if (c === 'auth/email-already-in-use') return 'Account already exists.';
  if (c === 'auth/invalid-credential') return 'Invalid email or password.';
  if (c === 'auth/weak-password') return 'Password must be 6+ characters.';
  return 'Auth failed. Try again.';
}


// ═══════════════════════════════════════════════════════════════
//  TAB NAV + LAZY LOAD
// ═══════════════════════════════════════════════════════════════
async function switchTab(tabName) {
  S.activeTab = tabName; S.activeClientId = null;
  screens.forEach(s => s.classList.remove('active'));
  tabs.forEach(t => t.classList.remove('active'));
  const target = $(`screen-${tabName}`);
  if (target) target.classList.add('active');
  tabs.forEach(t => { if (t.dataset.tab === tabName) t.classList.add('active'); });

  if (tabName === 'clients' && !S.clients) S.clients = await db.getClients(S.uid);
  if (tabName === 'exercise' && !S.workouts) S.workouts = await db.getWorkouts(S.uid);
  if (tabName === 'diet' && !S.diets) S.diets = await db.getDiets(S.uid);
  render();
}
window.switchTab = switchTab;

function render() {
  if (S.activeTab === 'clients') renderClients();
  else if (S.activeTab === 'exercise') renderWorkouts();
  else if (S.activeTab === 'diet') renderDiets();
}


// ═══════════════════════════════════════════════════════════════
//  RENDERERS
// ═══════════════════════════════════════════════════════════════
function renderClients() {
  el.clientList.innerHTML = '';
  if (!S.clients || S.clients.length === 0) { el.clientEmpty.style.display = 'block'; return; }
  el.clientEmpty.style.display = 'none';
  let list = S.clients.filter(c => S.showArchived ? c.archived : !c.archived);
  list.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    if (S.sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
    return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
  });
  if (list.length === 0) {
    el.clientList.innerHTML = `<p style="text-align:center;color:var(--text-muted);padding:32px;">No ${S.showArchived ? 'archived' : ''} clients.</p>`;
    return;
  }
  list.forEach(c => {
    const av = c.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1a1b1f&color=fff&size=100`;
    const div = document.createElement('div');
    div.className = 'neu-card'; div.dataset.id = c.id;
    div.innerHTML = `
      <div class="card-info">
        <div class="avatar-wrap"><img src="${av}" alt="${esc(c.name)}" /></div>
        <div><h3>${esc(c.name)}</h3><p>${esc(c.goal || 'No goal set')}</p></div>
      </div>
      ${c.pinned ? '<svg class="pin-badge" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-4-4 1.41-1.41L11 14.17l6.59-6.59L19 9l-8 8z"/></svg>' : ''}
      <div class="card-chevron"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg></div>
    `;
    div.onclick = () => openClientDetail(c.id);
    div.ondblclick = () => openClientDetail(c.id);
    bindLongPress(div, (x, y) => showClientCtx(c.id, x, y));
    div.oncontextmenu = e => { e.preventDefault(); showClientCtx(c.id, e.clientX, e.clientY); };
    el.clientList.appendChild(div);
  });
}

function renderWorkouts() {
  el.workoutList.innerHTML = '';
  if (!S.workouts || S.workouts.length === 0) { el.workoutEmpty.style.display = 'block'; return; }
  el.workoutEmpty.style.display = 'none';
  S.workouts.forEach(w => {
    const cName = getCached(w.clientId)?.name || 'Client';
    const div = document.createElement('div');
    div.className = 'neu-card';
    div.innerHTML = `
      <div class="card-info">
        <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6.5 6.5h11"/><path d="M17.5 17.5h-11"/><path d="M4 10h2v4H4z"/><path d="M18 10h2v4h-2z"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M7 10h10v4H7z"/></svg></div>
        <div><h3>${esc(w.title)}</h3><p>For: ${esc(cName)}</p></div>
      </div>
      <div class="card-chevron"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg></div>
    `;
    div.ondblclick = () => openClientDetail(w.clientId);
    bindLongPress(div, (x, y) => showItemCtx('workout', w, x, y));
    div.oncontextmenu = e => { e.preventDefault(); showItemCtx('workout', w, e.clientX, e.clientY); };
    el.workoutList.appendChild(div);
  });
}

function renderDiets() {
  el.dietList.innerHTML = '';
  if (!S.diets || S.diets.length === 0) { el.dietEmpty.style.display = 'block'; return; }
  el.dietEmpty.style.display = 'none';
  S.diets.forEach(d => {
    const cName = getCached(d.clientId)?.name || 'Client';
    const div = document.createElement('div');
    div.className = 'neu-card';
    div.innerHTML = `
      <div class="card-info">
        <div class="icon-circle"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2l1 1"/><path d="M7 6l-1.5 1.5"/><circle cx="11" cy="11" r="2"/><path d="m21 2-8 8"/><path d="M17 6V3h3"/></svg></div>
        <div><h3>${esc(d.title)}</h3><p>For: ${esc(cName)}</p></div>
      </div>
      <div class="card-chevron"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg></div>
    `;
    div.ondblclick = () => openClientDetail(d.clientId);
    bindLongPress(div, (x, y) => showItemCtx('diet', d, x, y));
    div.oncontextmenu = e => { e.preventDefault(); showItemCtx('diet', d, e.clientX, e.clientY); };
    el.dietList.appendChild(div);
  });
}


// ═══════════════════════════════════════════════════════════════
//  CLIENT DETAIL (Timeline + PDF bubbles)
// ═══════════════════════════════════════════════════════════════
async function openClientDetail(clientId) {
  S.activeClientId = clientId;
  screens.forEach(s => s.classList.remove('active'));
  $('screen-client-detail').classList.add('active');

  const c = getCached(clientId);
  if (!c) return;

  el.detailName.textContent = c.name;
  const av = c.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1a1b1f&color=fff&size=100`;
  el.detailHero.innerHTML = `
    <img class="detail-hero-avatar" src="${av}" alt="${esc(c.name)}" />
    <div class="detail-hero-info">
      <h3>${esc(c.name)}</h3>
      <p>${esc(c.gender || '')} ${c.age ? '· Age ' + esc(c.age) : ''}</p>
      ${c.phone ? `<p>📱 ${esc(c.phone)}</p>` : ''}
      ${c.goal ? `<span class="detail-tag">${esc(c.goal)}</span>` : ''}
      ${c.notes ? `<p style="margin-top:6px;font-size:12px;color:var(--text-muted)">${esc(c.notes)}</p>` : ''}
    </div>
  `;

  // Ensure workouts and diets are loaded into cache
  if (!S.workouts) S.workouts = await db.getWorkouts(S.uid);
  if (!S.diets) S.diets = await db.getDiets(S.uid);

  const cWorkouts = S.workouts.filter(w => w.clientId === clientId);
  const cDiets = S.diets.filter(d => d.clientId === clientId);

  const timeline = [
    ...cWorkouts.map(w => ({ ...w, _type: 'workout' })),
    ...cDiets.map(d => ({ ...d, _type: 'diet' }))
  ].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

  // Get local PDFs for this client
  const localPdfs = getLocalPdfs(clientId);

  if (timeline.length === 0 && localPdfs.length === 0) {
    el.detailTimeline.innerHTML = '';
    el.detailTimelineEmpty.style.display = 'block';
  } else {
    el.detailTimelineEmpty.style.display = 'none';
    let html = '';

    // Merge timeline items with PDF bubbles
    timeline.forEach(item => {
      const isW = item._type === 'workout';
      const iconSvg = isW
        ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6.5 6.5h11"/><path d="M17.5 17.5h-11"/><path d="M4 10h2v4H4z"/><path d="M18 10h2v4h-2z"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M7 10h10v4H7z"/></svg>'
        : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 2l1 1"/><path d="M7 6l-1.5 1.5"/><circle cx="11" cy="11" r="2"/><path d="m21 2-8 8"/><path d="M17 6V3h3"/></svg>';
      const dateStr = item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : '';
      html += `
        <div class="timeline-item" data-id="${item.id}" data-type="${item._type}">
          <div class="timeline-icon ${item._type}">${iconSvg}</div>
          <div class="timeline-text">
            <h4>${esc(item.title)}</h4>
            <p>${isW ? 'Workout' : 'Diet'} · ${dateStr}</p>
          </div>
        </div>
      `;

      // Check if PDF exists locally for this item
      const pdfKey = `pdf_${item.id}`;
      if (localStorage.getItem(pdfKey)) {
        html += renderPdfBubble(item.id, item.title, item._type);
      }
    });

    el.detailTimeline.innerHTML = html;

    // Bind context menus on timeline items
    el.detailTimeline.querySelectorAll('.timeline-item').forEach(ti => {
      const item = timeline.find(t => t.id === ti.dataset.id);
      if (item) {
        bindLongPress(ti, (x, y) => showItemCtx(ti.dataset.type, item, x, y));
        ti.oncontextmenu = e => { e.preventDefault(); showItemCtx(ti.dataset.type, item, e.clientX, e.clientY); };
        ti.ondblclick = () => showItemCtx(ti.dataset.type, item, window.innerWidth / 2, window.innerHeight / 2);
      }
    });

    // Bind PDF bubble actions
    el.detailTimeline.querySelectorAll('.pdf-download-btn').forEach(btn => {
      btn.onclick = () => downloadPdf(btn.dataset.itemId);
    });
    el.detailTimeline.querySelectorAll('.pdf-share-btn').forEach(btn => {
      btn.onclick = () => {
        const item = timeline.find(t => t.id === btn.dataset.itemId);
        if (item) sharePdfOrText(item);
      };
    });
  }
}
window.openClient = openClientDetail;

el.btnBack.onclick = () => switchTab('clients');
el.btnDeleteClient.onclick = async () => {
  if (!confirm('Delete this client permanently?')) return;
  await db.deleteClient(S.uid, S.activeClientId);
  S.clients = S.clients.filter(c => c.id !== S.activeClientId);
  switchTab('clients');
};


// ═══════════════════════════════════════════════════════════════
//  PDF GENERATION (jsPDF — local only)
// ═══════════════════════════════════════════════════════════════
function generatePdf(item) {
  try {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF library is still loading. Please try again in a moment.');
      return null;
    }
    const { jsPDF } = window.jspdf;
    const isW = item._type === 'workout' || S.ctxType === 'workout';
    const label = isW ? 'Workout Plan' : 'Diet Plan';
    const cName = getCached(item.clientId)?.name || 'Client';

    const doc = new jsPDF();
    const pageW = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(48, 188, 237);
    doc.rect(0, 0, pageW, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('Gloom Gym', 20, 22);
    doc.setFontSize(12);
    doc.text(label, 20, 32);

    // Client info
    doc.setTextColor(51, 65, 133);
    doc.setFontSize(16);
    doc.text(item.title || 'Untitled', 20, 55);
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text('Client: ' + cName, 20, 64);
    const dateStr = item.createdAt ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : 'N/A';
    doc.text('Date: ' + dateStr, 20, 71);

    // Divider
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 76, pageW - 20, 76);

    // Content
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(11);
    let y = 86;
    const content = formatDataForPdf(item.data);
    const lines = doc.splitTextToSize(content, pageW - 40);
    lines.forEach(line => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(line, 20, y);
      y += 6;
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Generated by Gloom Gym App', 20, 285);

    // Store as base64 in localStorage
    const pdfData = doc.output('datauristring');
    localStorage.setItem('pdf_' + item.id, pdfData);
    return pdfData;
  } catch (err) {
    console.error('PDF generation failed:', err);
    alert('PDF generation failed: ' + err.message);
    return null;
  }
}

function formatDataForPdf(data) {
  if (!data) return 'No content.';
  if (data.lines && Array.isArray(data.lines)) return data.lines.join('\n');
  if (typeof data === 'string') return data;
  return Object.entries(data).map(([k, v]) => {
    if (Array.isArray(v)) return `${k}:\n  ${v.join('\n  ')}`;
    return `${k}: ${v}`;
  }).join('\n');
}

function renderPdfBubble(itemId, title, type) {
  return `
    <div class="pdf-bubble">
      <div class="pdf-bubble-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      </div>
      <div class="pdf-bubble-text">
        <h4>${esc(title)}.pdf</h4>
        <p>${type === 'workout' ? 'Workout' : 'Diet'} PDF · Local</p>
      </div>
      <div class="pdf-bubble-actions">
        <button class="pdf-download-btn" data-item-id="${itemId}" title="Download">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>
        <button class="pdf-share-btn" data-item-id="${itemId}" title="Share">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
        </button>
      </div>
    </div>`;
}

function downloadPdf(itemId) {
  const data = localStorage.getItem(`pdf_${itemId}`);
  if (!data) return;
  const link = document.createElement('a');
  link.href = data;
  link.download = `gloom_gym_${itemId}.pdf`;
  link.click();
}

function getLocalPdfs(clientId) {
  // Scan localStorage for PDFs belonging to items of this client
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith('pdf_')) keys.push(k);
  }
  return keys;
}


// ═══════════════════════════════════════════════════════════════
//  SHARE (Web Share API + WhatsApp)
// ═══════════════════════════════════════════════════════════════
async function sharePdfOrText(item) {
  const isW = item._type === 'workout' || S.ctxType === 'workout';
  const label = isW ? 'Workout' : 'Diet Plan';
  const cName = getCached(item.clientId)?.name || 'Client';
  const client = getCached(item.clientId);

  // Ensure PDF is generated
  let pdfData = localStorage.getItem(`pdf_${item.id}`);
  if (!pdfData) pdfData = generatePdf(item);

  // Build sharable text
  let body = `${label}: ${item.title}\nClient: ${cName}\n\n`;
  body += formatDataForPdf(item.data);

  // Try Web Share API with file
  if (navigator.share && navigator.canShare) {
    try {
      const blob = dataURItoBlob(pdfData);
      const file = new File([blob], `${item.title}.pdf`, { type: 'application/pdf' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: `${label} — ${item.title}`, text: body, files: [file] });
        return;
      }
    } catch (e) { /* fallback below */ }
  }

  // Fallback: WhatsApp if phone number exists
  if (client?.phone) {
    const waUrl = `https://wa.me/${client.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(body)}`;
    window.open(waUrl, '_blank');
  } else if (navigator.share) {
    navigator.share({ title: `${label} — ${item.title}`, text: body }).catch(() => {});
  } else {
    navigator.clipboard.writeText(body).then(() => alert('Copied to clipboard!')).catch(() => alert(body));
  }
}

function shareViaWhatsApp(item) {
  const client = getCached(item.clientId);
  if (!client?.phone) { alert('No phone number for this client.'); return; }
  const isW = item._type === 'workout' || S.ctxType === 'workout';
  const label = isW ? 'Workout' : 'Diet Plan';
  let body = `*${label}: ${item.title}*\nClient: ${client.name}\n\n`;
  body += formatDataForPdf(item.data);
  const waUrl = `https://wa.me/${client.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(body)}`;
  window.open(waUrl, '_blank');
}

function dataURItoBlob(dataURI) {
  const byteString = atob(dataURI.split(',')[1]);
  const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
  return new Blob([ab], { type: mimeString });
}


// ═══════════════════════════════════════════════════════════════
//  CONTEXT MENUS
// ═══════════════════════════════════════════════════════════════
function showClientCtx(clientId, x, y) {
  S.ctxTarget = clientId; S.ctxType = 'client';
  const c = getCached(clientId);
  el.ctxMenu.innerHTML = `
    <button class="ctx-item" data-action="pin">${c?.pinned ? 'Unpin' : 'Pin'}</button>
    <button class="ctx-item" data-action="archive">${c?.archived ? 'Unarchive' : 'Archive'}</button>
    <div class="ctx-divider"></div>
    <button class="ctx-item danger" data-action="delete">Delete</button>
  `;
  positionCtx(el.ctxMenu, x, y);
  el.ctxOverlay.style.display = 'block';
}

function showItemCtx(type, item, x, y) {
  S.ctxTarget = item; S.ctxType = type;
  const client = getCached(item.clientId);
  const hasPhone = !!client?.phone;
  el.ctxMenu.innerHTML = `
    <button class="ctx-item" data-action="convert-pdf">Convert to PDF</button>
    <button class="ctx-item" data-action="share">Share</button>
    ${hasPhone ? '<button class="ctx-item" data-action="whatsapp">Send via WhatsApp</button>' : ''}
    <div class="ctx-divider"></div>
    <button class="ctx-item danger" data-action="delete">Delete</button>
  `;
  positionCtx(el.ctxMenu, x, y);
  el.ctxOverlay.style.display = 'block';
}

function positionCtx(menu, x, y) {
  menu.style.left = Math.min(x, window.innerWidth - 200) + 'px';
  menu.style.top = Math.min(y, window.innerHeight - 200) + 'px';
}

el.ctxOverlay.onclick = e => {
  const btn = e.target.closest('.ctx-item');
  if (btn) handleCtxAction(btn.dataset.action);
  el.ctxOverlay.style.display = 'none';
};

async function handleCtxAction(action) {
  if (S.ctxType === 'client') {
    const id = S.ctxTarget;
    if (action === 'pin') {
      const c = getCached(id); await db.updateClient(S.uid, id, { pinned: !c.pinned });
      c.pinned = !c.pinned; renderClients();
    } else if (action === 'archive') {
      const c = getCached(id); await db.updateClient(S.uid, id, { archived: !c.archived });
      c.archived = !c.archived; renderClients();
    } else if (action === 'delete') {
      if (!confirm('Delete this client?')) return;
      await db.deleteClient(S.uid, id);
      S.clients = S.clients.filter(c => c.id !== id); renderClients();
    }
  } else {
    const item = S.ctxTarget;
    if (action === 'convert-pdf') {
      generatePdf(item);
      alert('PDF generated and saved locally!');
      if (S.activeClientId) openClientDetail(S.activeClientId);
    } else if (action === 'share') {
      sharePdfOrText(item);
    } else if (action === 'whatsapp') {
      shareViaWhatsApp(item);
    } else if (action === 'delete') {
      if (!confirm(`Delete this ${S.ctxType}?`)) return;
      if (S.ctxType === 'workout') {
        await db.deleteWorkout(S.uid, item.id);
        S.workouts = S.workouts.filter(w => w.id !== item.id); renderWorkouts();
      } else {
        await db.deleteDiet(S.uid, item.id);
        S.diets = S.diets.filter(d => d.id !== item.id); renderDiets();
      }
      // Remove local PDF too
      localStorage.removeItem(`pdf_${item.id}`);
      if (S.activeClientId) openClientDetail(S.activeClientId);
    }
  }
}


// ═══════════════════════════════════════════════════════════════
//  3-DOT MENU
// ═══════════════════════════════════════════════════════════════
el.btn3dot.onclick = () => {
  // Position dot menu relative to the button (inside phone mockup)
  const rect = el.btn3dot.getBoundingClientRect();
  const dotMenu = $('dot-menu');
  dotMenu.style.top = (rect.bottom + 4) + 'px';
  dotMenu.style.left = rect.left + 'px';
  el.dotOverlay.style.display = 'block';
};
el.dotOverlay.onclick = e => {
  const btn = e.target.closest('.ctx-item');
  if (btn) {
    const a = btn.dataset.action;
    if (a === 'sort-recent') { S.sortBy = 'recent'; renderClients(); }
    else if (a === 'sort-name') { S.sortBy = 'name'; renderClients(); }
    else if (a === 'show-archived') {
      S.showArchived = !S.showArchived;
      btn.textContent = S.showArchived ? 'Show Active' : 'Show Archived';
      renderClients();
    }
  }
  el.dotOverlay.style.display = 'none';
};


// ═══════════════════════════════════════════════════════════════
//  LOCAL STORAGE — DRAFTS
// ═══════════════════════════════════════════════════════════════
function saveDraft(type, data) {
  localStorage.setItem(`draft_${S.uid}_${type}`, JSON.stringify(data));
}

function loadDraft(type) {
  const raw = localStorage.getItem(`draft_${S.uid}_${type}`);
  return raw ? JSON.parse(raw) : null;
}

function clearDraft(type) {
  localStorage.removeItem(`draft_${S.uid}_${type}`);
}


// ═══════════════════════════════════════════════════════════════
//  MULTI-STEP MODAL
// ═══════════════════════════════════════════════════════════════
async function openModal(type) {
  S.modalType = type; S.modalStep = 0;
  S.modalSelectedClient = S.activeClientId || null;
  el.modalError.textContent = '';
  el.modal.style.display = 'flex';

  if (type === 'client') {
    el.stepDots.style.display = 'none';
    el.modalTitle.textContent = 'Add New Client';
    el.modalBody.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:20px;">
        <div id="m-photo-circle" style="width:80px;height:80px;border-radius:50%;background:var(--bg-alt);border:3px dashed var(--shadow-dark);display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;transition:border-color 0.2s;">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" style="width:32px;height:32px;"><path d="M19 21v-2a4 4 0 00-4-4H9a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
        <p style="font-size:12px;color:var(--text-muted);margin-top:8px;">Tap to add photo</p>
        <input type="file" id="m-photo-input" accept="image/*" style="display:none;" />
      </div>
      <div class="auth-input-group"><label>Full Name *</label>
        <div class="auth-input-wrap"><input type="text" id="m-name" required /></div></div>
      <div class="auth-input-group"><label>Phone Number *</label>
        <div class="auth-input-wrap"><input type="tel" id="m-phone" required placeholder="+91 98765 43210" /></div></div>
      <div class="auth-input-group"><label>Gender</label>
        <div class="auth-input-wrap"><select id="m-gender">
          <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
        </select></div></div>
      <div class="auth-input-group"><label>Age</label>
        <div class="auth-input-wrap"><input type="number" id="m-age" /></div></div>
      <div class="auth-input-group"><label>Fitness Goal</label>
        <div class="auth-input-wrap"><select id="m-goal">
          <option value="">Select</option><option value="Fat Loss">Fat Loss</option><option value="Muscle Gain">Muscle Gain</option><option value="Strength">Strength</option><option value="Custom">Custom</option>
        </select></div></div>
      <div class="auth-input-group"><label>Notes (optional)</label>
        <div class="auth-input-wrap" style="padding:8px;"><textarea id="m-notes" placeholder="Any additional info..."></textarea></div></div>
    `;
    el.modalActions.innerHTML = '<button type="submit" class="cta-button">Save Client</button>';

    // Photo upload handler
    const photoCircle = $('m-photo-circle');
    const photoInput = $('m-photo-input');
    photoCircle.onclick = () => photoInput.click();
    photoInput.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        photoCircle.innerHTML = `<img src="${ev.target.result}" style="width:100%;height:100%;object-fit:cover;" />`;
        photoCircle.style.borderStyle = 'solid';
        photoCircle.style.borderColor = 'var(--accent)';
      };
      reader.readAsDataURL(file);
    };
  } else {
    if (!S.clients) S.clients = await db.getClients(S.uid);
    if (!S.clients || S.clients.length === 0) {
      el.stepDots.style.display = 'none';
      el.modalTitle.textContent = 'No Clients';
      el.modalBody.innerHTML = '<p style="color:var(--text-muted);text-align:center;">Add a client first.</p>';
      el.modalActions.innerHTML = '';
      return;
    }
    showStep(0);
  }
}

function showStep(step) {
  S.modalStep = step;
  updateStepDots(step);
  el.stepDots.style.display = 'flex';
  const isW = S.modalType === 'workout';
  const label = isW ? 'Training Program' : 'Diet Plan';

  if (step === 0) {
    el.modalTitle.textContent = 'Select Client';
    const active = S.clients.filter(c => !c.archived);
    el.modalBody.innerHTML = active.map(c => {
      const av = c.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=1a1b1f&color=fff&size=80`;
      return `
        <div class="template-card ${S.modalSelectedClient === c.id ? 'selected' : ''}" data-cid="${c.id}">
          <img src="${av}" style="width:40px;height:40px;border-radius:50%;flex-shrink:0;" />
          <div><h3>${esc(c.name)}</h3><p>${esc(c.goal || 'No goal')}</p></div>
        </div>`;
    }).join('');
    el.modalActions.innerHTML = '<button type="button" class="cta-button" id="btn-step-next" disabled>Next</button>';
    el.modalBody.querySelectorAll('.template-card').forEach(tc => {
      tc.onclick = () => {
        el.modalBody.querySelectorAll('.template-card').forEach(t => t.classList.remove('selected'));
        tc.classList.add('selected');
        S.modalSelectedClient = tc.dataset.cid;
        $('btn-step-next').disabled = false;
      };
    });
    $('btn-step-next').onclick = () => showStep(1);

  } else if (step === 1) {
    el.modalTitle.textContent = 'Choose Template';
    el.modalBody.innerHTML = `
      <div class="template-card selected" data-tpl="blank">
        <div class="template-card-icon" style="background:linear-gradient(135deg,var(--accent-from),var(--accent-to));">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
        </div>
        <div><h3>Blank Template</h3><p>Start from scratch</p></div>
      </div>
      <div class="template-card" data-tpl="premade" style="opacity:0.5;">
        <div class="template-card-icon" style="background:linear-gradient(135deg,#667eea,#764ba2);">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>
        </div>
        <div><h3>Preloaded Templates</h3><p>Coming soon</p></div>
      </div>
      <div class="template-card" data-tpl="import" style="opacity:0.5;">
        <div class="template-card-icon" style="background:linear-gradient(135deg,#f093fb,#f5576c);">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        <div><h3>Import Template</h3><p>Coming soon</p></div>
      </div>
    `;
    el.modalActions.innerHTML = '<button type="button" class="cta-button" id="btn-step-next2">Next</button>';
    $('btn-step-next2').onclick = () => showStep(2);

  } else if (step === 2) {
    el.modalTitle.textContent = `Create ${label}`;
    const cName = getCached(S.modalSelectedClient)?.name || '';

    // Check for draft recovery
    const draft = loadDraft(S.modalType);
    const draftTitle = draft?.title || '';
    const draftData = draft?.data || '';

    el.modalBody.innerHTML = `
      ${draft ? '<p style="color:#fbbf24;font-size:12px;margin-bottom:8px;">📝 Draft restored</p>' : ''}
      <div class="auth-input-group"><label>Title *</label>
        <div class="auth-input-wrap"><input type="text" id="m-title" required value="${esc(draftTitle)}" placeholder="${isW ? 'e.g. Upper Body Strength' : 'e.g. High Protein Plan'}" /></div></div>
      <div class="auth-input-group"><label>Client</label>
        <div class="auth-input-wrap"><input type="text" value="${esc(cName)}" disabled /></div></div>
      <div class="auth-input-group"><label>Plan Content *</label>
        <div class="auth-input-wrap" style="padding:8px;">
          <textarea id="m-data" required placeholder="${isW ? 'Day 1: Bench Press 4x12\nDay 2: Squats 4x10' : 'Breakfast: Oats + Eggs\nLunch: Chicken + Rice'}" style="min-height:120px;">${esc(draftData)}</textarea>
        </div></div>
    `;
    el.modalActions.innerHTML = `
      <button type="button" class="btn-secondary" id="btn-save-draft">Save Draft</button>
      <button type="submit" class="cta-button" id="modal-submit">Save & Send</button>
    `;
    $('btn-save-draft').onclick = () => {
      saveDraft(S.modalType, {
        title: $('m-title').value,
        data: $('m-data').value,
        clientId: S.modalSelectedClient
      });
      alert('Draft saved locally!');
      closeModal();
    };
  }
}

function updateStepDots(step) {
  el.stepDots.querySelectorAll('.step-dot').forEach((d, i) => d.classList.toggle('active', i === step));
}

function closeModal() {
  el.modal.style.display = 'none';
  el.modalForm.reset();
  el.stepDots.style.display = 'none';
}
el.modalClose.onclick = e => { e.preventDefault(); closeModal(); };

// Form submission
el.modalForm.onsubmit = async e => {
  e.preventDefault();
  if (S.modalType === 'client') await submitClient();
  else if (S.modalType === 'workout' || S.modalType === 'diet') await submitPlan();
  // templates, help, settings handled by their own button handlers
};

async function submitClient() {
  const btn = el.modalActions.querySelector('button');
  if (btn) btn.disabled = true;
  try {
    const phone = $('m-phone').value.trim();
    if (!phone || phone.length < 6) {
      el.modalError.textContent = 'Please enter a valid phone number.';
      if (btn) btn.disabled = false;
      return;
    }
    const photoImg = document.querySelector('#m-photo-circle img');
    const photoData = photoImg ? photoImg.src : '';

    const payload = {
      name: $('m-name').value,
      phone: phone,
      gender: $('m-gender')?.value || '',
      age: $('m-age')?.value || '',
      goal: $('m-goal')?.value || '',
      photo: photoData,
      notes: $('m-notes')?.value || ''
    };
    const res = await db.addClient(S.uid, payload);
    if (S.clients) S.clients.unshift({ id: res.id, pinned: false, archived: false, ...payload });
    renderClients();
    closeModal();
  } catch (err) {
    el.modalError.textContent = 'Failed to save.';
    console.error(err);
  } finally { if (btn) btn.disabled = false; }
}

async function submitPlan() {
  const btn = el.modalActions.querySelector('.cta-button');
  if (btn) btn.disabled = true;
  try {
    const rawText = $('m-data').value;
    let parsedData;
    try { parsedData = JSON.parse(rawText); } catch (e) {
      parsedData = { lines: rawText.split('\n').filter(l => l.trim()) };
    }
    const payload = { clientId: S.modalSelectedClient, title: $('m-title').value, data: parsedData };

    if (S.modalType === 'workout') {
      const res = await db.addWorkout(S.uid, payload);
      if (S.workouts) S.workouts.unshift({ id: res.id, ...payload });
      renderWorkouts();
    } else {
      const res = await db.addDiet(S.uid, payload);
      if (S.diets) S.diets.unshift({ id: res.id, ...payload });
      renderDiets();
    }

    // Clear draft on successful send
    clearDraft(S.modalType);
    closeModal();

    // Open client timeline to show the new item
    if (S.modalSelectedClient) openClientDetail(S.modalSelectedClient);
  } catch (err) {
    el.modalError.textContent = 'Failed to save.';
    console.error(err);
  } finally { if (btn) btn.disabled = false; }
}


// ═══════════════════════════════════════════════════════════════
//  LONG PRESS GESTURE
// ═══════════════════════════════════════════════════════════════
function bindLongPress(elem, callback) {
  let timer = null, moved = false;
  elem.addEventListener('touchstart', e => {
    moved = false;
    timer = setTimeout(() => {
      if (!moved) { e.preventDefault(); const t = e.touches[0]; callback(t.clientX, t.clientY); }
    }, 500);
  }, { passive: false });
  elem.addEventListener('touchmove', () => { moved = true; clearTimeout(timer); });
  elem.addEventListener('touchend', () => clearTimeout(timer));
  elem.addEventListener('touchcancel', () => clearTimeout(timer));
}


// ═══════════════════════════════════════════════════════════════
//  BIND BUTTONS + TABS
// ═══════════════════════════════════════════════════════════════
el.addClient.onclick = () => openModal('client');
el.addExercise.onclick = () => openModal('workout');
el.addDiet.onclick = () => openModal('diet');
el.detailAddWorkout.onclick = () => openModal('workout');
el.detailAddDiet.onclick = () => openModal('diet');
tabs.forEach(t => { t.onclick = () => switchTab(t.dataset.tab); });


// ═══════════════════════════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════════════════════════
function esc(str) {
  if (!str) return '';
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}
function getCached(id) { return S.clients?.find(c => c.id === id) || null; }


// ═══════════════════════════════════════════════════════════════
//  PROFILE — PHOTO UPLOAD (localStorage)
// ═══════════════════════════════════════════════════════════════
function initProfile() {
  const ring = $('profile-avatar-ring');
  const placeholder = $('profile-avatar-placeholder');
  const fileInput = $('profile-photo-input');

  // Load saved photo from localStorage
  const savedPhoto = localStorage.getItem('profile_photo_' + S.uid);
  if (savedPhoto) {
    placeholder.innerHTML = '<img src="' + savedPhoto + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />';
  }

  // Load saved name from localStorage
  const savedName = localStorage.getItem('profile_name_' + S.uid);
  if (savedName) el.profName.textContent = savedName;

  ring.onclick = () => fileInput.click();
  fileInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      placeholder.innerHTML = '<img src="' + dataUrl + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />';
      localStorage.setItem('profile_photo_' + S.uid, dataUrl);
    };
    reader.readAsDataURL(file);
  };
}


// ═══════════════════════════════════════════════════════════════
//  PROFILE — EDITABLE NAME
// ═══════════════════════════════════════════════════════════════
$('btn-edit-name').onclick = () => editProfileName();
el.profName.onclick = () => editProfileName();

async function editProfileName() {
  const current = el.profName.textContent;
  const newName = prompt('Enter your display name:', current);
  if (!newName || newName.trim() === '' || newName.trim() === current) return;

  el.profName.textContent = newName.trim();
  localStorage.setItem('profile_name_' + S.uid, newName.trim());

  // Also save to Firestore
  try {
    await db.updateDoc_generic(S.uid, { displayName: newName.trim() });
  } catch (e) {
    console.warn('Could not save name to Firestore:', e);
  }
}


// ═══════════════════════════════════════════════════════════════
//  PROFILE — HELP & SUPPORT
// ═══════════════════════════════════════════════════════════════
$('btn-help-support').onclick = () => {
  el.modal.style.display = 'flex';
  el.stepDots.style.display = 'none';
  S.modalType = 'help';
  el.modalTitle.textContent = 'Help & Support';
  el.modalBody.innerHTML = `
    <div style="text-align:center;padding:20px 10px;">
      <div style="width:60px;height:60px;margin:0 auto 16px;border-radius:50%;background:linear-gradient(135deg,var(--accent-from),var(--accent-to));display:flex;align-items:center;justify-content:center;">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" style="width:28px;height:28px;"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </div>
      <h3 style="margin-bottom:16px;color:var(--text-primary);">Contact Support</h3>
      <div style="background:var(--bg-alt);border-radius:12px;padding:16px;margin-bottom:12px;">
        <p style="font-size:14px;margin-bottom:10px;">📞 <a href="tel:9863987162" style="color:var(--accent);text-decoration:none;font-weight:500;">9863987162</a></p>
        <p style="font-size:14px;">📞 <a href="tel:6909695682" style="color:var(--accent);text-decoration:none;font-weight:500;">6909695682</a></p>
      </div>
      <p style="font-size:12px;color:var(--text-muted);">Available Mon–Sat, 10 AM – 7 PM</p>
    </div>
  `;
  el.modalActions.innerHTML = '<button type="button" class="cta-button" onclick="document.getElementById(\'modal-overlay\').style.display=\'none\'">Close</button>';
};


// ═══════════════════════════════════════════════════════════════
//  PROFILE — MANAGE TEMPLATES (localStorage)
// ═══════════════════════════════════════════════════════════════
function getCustomTemplates() {
  const raw = localStorage.getItem('custom_templates_' + S.uid);
  return raw ? JSON.parse(raw) : [];
}

function saveCustomTemplates(arr) {
  localStorage.setItem('custom_templates_' + S.uid, JSON.stringify(arr));
}

$('btn-manage-templates').onclick = () => openTemplatesModal();

function openTemplatesModal() {
  el.modal.style.display = 'flex';
  el.stepDots.style.display = 'none';
  S.modalType = 'templates';
  el.modalTitle.textContent = 'Manage Templates';

  const templates = getCustomTemplates();
  let listHtml = '';

  if (templates.length === 0) {
    listHtml = '<p style="text-align:center;color:var(--text-muted);padding:20px;">No custom templates yet.</p>';
  } else {
    listHtml = templates.map((t, i) => `
      <div class="neu-card" style="margin-bottom:8px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;">
        <div>
          <h3 style="font-size:14px;">${esc(t.name)}</h3>
          <p style="font-size:11px;color:var(--text-muted);">${esc((t.content || '').substring(0, 50))}${t.content && t.content.length > 50 ? '...' : ''}</p>
        </div>
        <button type="button" class="tpl-delete-btn" data-idx="${i}" style="background:none;border:none;cursor:pointer;color:#e74c3c;padding:4px;">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
        </button>
      </div>
    `).join('');
  }

  el.modalBody.innerHTML = `
    ${listHtml}
    <div style="margin-top:16px;">
      <button type="button" class="cta-button-small" id="btn-add-custom-tpl" style="width:100%;">+ Add Custom Template</button>
    </div>
  `;
  el.modalActions.innerHTML = '<button type="button" class="cta-button" onclick="document.getElementById(\'modal-overlay\').style.display=\'none\'">Done</button>';

  // Bind delete buttons
  el.modalBody.querySelectorAll('.tpl-delete-btn').forEach(btn => {
    btn.onclick = () => {
      const idx = parseInt(btn.dataset.idx);
      const tpls = getCustomTemplates();
      tpls.splice(idx, 1);
      saveCustomTemplates(tpls);
      openTemplatesModal(); // re-render
    };
  });

  // Bind add button
  $('btn-add-custom-tpl').onclick = () => openAddTemplateForm();
}

function openAddTemplateForm() {
  el.modalTitle.textContent = 'New Template';
  el.modalBody.innerHTML = `
    <div class="auth-input-group"><label>Template Name *</label>
      <div class="auth-input-wrap"><input type="text" id="tpl-name" required placeholder="e.g. Push Pull Legs" /></div></div>
    <div class="auth-input-group"><label>Template Content *</label>
      <div class="auth-input-wrap" style="padding:8px;">
        <textarea id="tpl-content" required placeholder="Day 1: Push\nBench Press 4x12\nOHP 3x10\n..." style="min-height:120px;"></textarea>
      </div></div>
  `;
  el.modalActions.innerHTML = `
    <button type="button" class="btn-secondary" id="btn-tpl-back">Back</button>
    <button type="button" class="cta-button" id="btn-tpl-save">Save Template</button>
  `;
  $('btn-tpl-back').onclick = () => openTemplatesModal();
  $('btn-tpl-save').onclick = () => {
    const name = $('tpl-name').value.trim();
    const content = $('tpl-content').value.trim();
    if (!name || !content) { el.modalError.textContent = 'Both fields required.'; return; }
    const templates = getCustomTemplates();
    templates.push({ name, content, createdAt: Date.now() });
    saveCustomTemplates(templates);
    el.modalError.textContent = '';
    openTemplatesModal();
  };
}


// ═══════════════════════════════════════════════════════════════
//  PROFILE — SETTINGS (Clear Local Data)
// ═══════════════════════════════════════════════════════════════
$('btn-settings').onclick = () => {
  el.modal.style.display = 'flex';
  el.stepDots.style.display = 'none';
  S.modalType = 'settings';
  el.modalTitle.textContent = 'Settings';
  el.modalBody.innerHTML = `
    <div style="padding:10px 0;">
      <button type="button" class="profile-menu-item" id="btn-clear-local" style="margin-bottom:12px;">
        <div class="icon-circle" style="background:linear-gradient(135deg,#f59e0b,#ef4444);">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" style="width:20px;height:20px;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
        </div>
        <div class="menu-text"><h3>Clear Local Data</h3><p>Remove drafts, PDFs, templates from this device</p></div>
      </button>
      <p style="font-size:11px;color:var(--text-muted);padding:0 4px;">This will NOT delete your Firestore data (clients, workouts, diets). Only local drafts, cached PDFs, and custom templates will be removed.</p>
    </div>
  `;
  el.modalActions.innerHTML = '<button type="button" class="cta-button" onclick="document.getElementById(\'modal-overlay\').style.display=\'none\'">Close</button>';

  $('btn-clear-local').onclick = () => {
    if (!confirm('Clear all local data? This removes drafts, PDFs, and templates. Your Firestore data is safe.')) return;
    clearAllLocalData();
    alert('Local data cleared!');
    closeModal();
  };
};

function clearAllLocalData() {
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key.startsWith('pdf_') || key.startsWith('draft_') || key.startsWith('custom_templates_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k));
}

