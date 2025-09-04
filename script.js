/* Noel Bank - polished realistic demo
   - Uses localStorage. Does not send real money.
   - Disclosure placed in Settings → About (not on main dashboard).
*/

const STORAGE_KEY = 'noel_bank_v2';
const AUTH_KEY = 'noel_bank_logged';

// Initial demo account + balance ($400,000,000)
const DEFAULT_USER = { username: 'noel_user', password: 'noel2025', name: 'Noel' };
const START_BALANCE = 400000000.00;

const $ = sel => document.querySelector(sel);
const money = n => n.toLocaleString('en-US', { style:'currency', currency:'USD', maximumFractionDigits:2 });
const nowIso = () => new Date().toISOString();
const pretty = iso => new Date(iso).toLocaleString();

function defaultState(){
  return {
    users: [ DEFAULT_USER ],
    loggedUser: null,
    profile: { name: 'Noel', email: 'noel@example.com' },
    balance: START_BALANCE,
    tx: [
      // initial: balance + two example transactions (1 success, 1 pending where money left)
      { id:'init', label:'Initial balance', type:'receive', amount: START_BALANCE, date: nowIso(), status:'successful', balanceAfter: START_BALANCE },
      { id:'t_success', label:'To: Alpha Holdings', type:'send', amount: 1000000, date: nowIso(), status:'successful', balanceAfter: START_BALANCE - 1000000 },
      { id:'t_pending', label:'To: Review — Large Transfer', type:'send', amount: 2000000, date: nowIso(), status:'pending', balanceAfter: START_BALANCE - 3000000 }
    ],
    settings: { theme: 'light' }
  };
}

function loadState(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw){ const s = defaultState(); saveState(s); return s; }
  try { return JSON.parse(raw); } catch(e){ const s = defaultState(); saveState(s); return s; }
}
function saveState(s){ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }
function isAuthed(){ return localStorage.getItem(AUTH_KEY) === '1'; }
function setAuthed(v){ if(v) localStorage.setItem(AUTH_KEY, '1'); else localStorage.removeItem(AUTH_KEY); }

function render(){
  const st = loadState();
  applyTheme(st.settings.theme);
  if(!isAuthed() || !st.loggedUser) renderAuth();
  else renderDashboard();
}

/* ---------- NAV helper ---------- */
function navHtml(){
  return `<div class="nav">
    <div class="brand"><div class="logo">NB</div><div><div class="h1">Noel Bank</div><div class="small">Online banking</div></div></div>
    <div class="nav-actions"><button class="btn ghost" onclick="openSettings()">Settings</button><button class="btn ghost" onclick="logout()">Logout</button></div>
  </div>`;
}

/* ---------- AUTH / LOGIN / CREATE / RESET ---------- */
function renderAuth(){
  const app = document.getElementById('app');
  app.innerHTML = navHtml() + `
    <div class="grid">
      <div class="card" style="max-width:640px;margin:24px auto">
        <h2>Sign in</h2>
        <div class="small">Enter username and password</div>
        <input id="u_name" class="input" placeholder="username" value="${DEFAULT_USER.username}">
        <input id="u_pass" class="input" type="password" placeholder="password" value="${DEFAULT_USER.password}">
        <div id="login_err" class="small" style="color:var(--danger);display:none;margin-bottom:8px">Invalid username or password</div>
        <button class="btn primary" onclick="login()">Sign in</button>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn ghost" onclick="renderCreate()">Create account</button>
          <button class="btn ghost" onclick="renderReset()">Reset password</button>
        </div>
        <div class="footer small" style="margin-top:12px">Tip: Demo credentials: <strong>${DEFAULT_USER.username}</strong> / <strong>${DEFAULT_USER.password}</strong></div>
      </div>
    </div>`;
}

function login(){
  const u = document.getElementById('u_name').value.trim();
  const p = document.getElementById('u_pass').value;
  const st = loadState();
  const user = st.users.find(x => x.username === u && x.password === p);
  if(user){ st.loggedUser = u; saveState(st); setAuthed(true); render(); }
  else { document.getElementById('login_err').style.display = 'block'; }
}

function renderCreate(){
  const app = document.getElementById('app');
  app.innerHTML = navHtml() + `
    <div class="card" style="max-width:720px;margin:24px auto">
      <h2>Create account</h2>
      <div class="small">Creates a local account for this browser only.</div>
      <input id="c_user" class="input" placeholder="username">
      <input id="c_pass" class="input" placeholder="password">
      <input id="c_name" class="input" placeholder="Full name (Noel)">
      <div style="display:flex;gap:8px">
        <button class="btn primary" onclick="createAccount()">Create</button>
        <button class="btn ghost" onclick="renderAuth()">Back</button>
      </div>
    </div>`;
}

function createAccount(){
  const u = document.getElementById('c_user').value.trim();
  const p = document.getElementById('c_pass').value;
  const n = document.getElementById('c_name').value || 'Noel';
  if(!u || !p){ alert('Enter username and password'); return; }
  const st = loadState();
  if(st.users.find(x=>x.username===u)){ alert('Username already exists'); return; }
  st.users.push({ username: u, password: p, name: n });
  st.profile.name = n;
  saveState(st);
  alert('Account created locally. Please sign in.');
  renderAuth();
}

function renderReset(){
  const app = document.getElementById('app');
  app.innerHTML = navHtml() + `
    <div class="card" style="max-width:640px;margin:24px auto">
      <h2>Reset Password</h2>
      <div class="small">Enter username to receive a simulated reset code.</div>
      <input id="r_user" class="input" placeholder="${DEFAULT_USER.username}">
      <div style="display:flex;gap:8px">
        <button class="btn primary" onclick="doReset()">Send code</button>
        <button class="btn ghost" onclick="renderAuth()">Back</button>
      </div>
      <div class="small" style="margin-top:10px;color:var(--muted)">This reset is simulated and performed locally in your browser.</div>
    </div>`;
}

function doReset(){
  const u = document.getElementById('r_user').value.trim() || DEFAULT_USER.username;
  const st = loadState();
  const found = st.users.find(x=>x.username===u);
  if(!found){ alert('User not found'); return; }
  const code = Math.floor(100000 + Math.random()*900000);
  const newPass = prompt(`Reset code (simulated): ${code}\nEnter new password:`,'newpass123');
  if(!newPass){ alert('Cancelled'); return; }
  found.password = newPass;
  saveState(st);
  alert('Password updated locally. Please sign in with new password.');
  renderAuth();
}

/* ---------- DASHBOARD / TRANSACTIONS ---------- */
function renderDashboard(){
  const st = loadState();
  const app = document.getElementById('app');

  const txHtml = st.tx.slice().reverse().map(t => `
    <div class="tx">
      <div>
        <div>${t.label}</div>
        <div class="meta small">${pretty(t.date)}</div>
      </div>
      <div style="text-align:right">
        <div class="amount">${t.type === 'send' ? '-' : '+'}${money(t.amount)}</div>
        <div class="meta small">Bal: ${money(t.balanceAfter)}</div>
        <div style="margin-top:6px"><span class="status ${t.status === 'successful' ? 'ok' : (t.status === 'pending' ? 'pending' : 'declined')}">${t.status}</span></div>
      </div>
    </div>`).join('') || '<div class="small">No transactions</div>';

  app.innerHTML = navHtml() + `
    <div class="grid cols-2" style="margin-top:18px">
      <div>
        <div class="card">
          <div class="small">Available balance</div>
          <div class="balance">${money(st.balance)}</div>
          <div class="account-meta">Account name: <strong>${st.profile.name}</strong></div>
          <div class="actions">
            <button class="btn primary" onclick="openSend()">Send</button>
            <button class="btn ghost" onclick="openReceive()">Receive</button>
            <button class="btn ghost" onclick="resetDemo()">Reset</button>
          </div>
        </div>

        <div class="card" style="margin-top:12px">
          <h3 style="margin:0 0 8px">Profile</h3>
          <div class="small">Name: ${st.profile.name}</div>
          <div class="small">Username: ${st.loggedUser || DEFAULT_USER.username}</div>
          <div class="small">Email: ${st.profile.email}</div>
        </div>
      </div>

      <div>
        <div class="card">
          <h3 style="margin:0 0 8px">Recent transactions</h3>
          <div class="tx-list">${txHtml}</div>
        </div>
      </div>
    </div>

    <div class="footer small" style="margin-top:18px">Noel Bank — secure online interface</div>
  `;
}

function openSend(){
  const app = document.getElementById('app');
  app.insertAdjacentHTML('afterbegin', `
    <div id="modal" class="modal-backdrop">
      <div class="card modal">
        <h3>Send money</h3>
        <div class="small">Large transfers may be set to pending for review.</div>
        <input id="s_to" class="input" placeholder="Recipient name">
        <input id="s_amount" class="input" type="number" placeholder="Amount (USD)">
        <div style="display:flex;gap:8px">
          <button class="btn primary" onclick="doSend()">Send</button>
          <button class="btn ghost" onclick="closeModal()">Cancel</button>
        </div>
      </div>
    </div>`);
}
function openReceive(){
  const app = document.getElementById('app');
  app.insertAdjacentHTML('afterbegin', `
    <div id="modal" class="modal-backdrop">
      <div class="card modal">
        <h3>Receive money</h3>
        <input id="r_from" class="input" placeholder="Sender name">
        <input id="r_amount" class="input" type="number" placeholder="Amount (USD)">
        <div style="display:flex;gap:8px">
          <button class="btn primary" onclick="doReceive()">Receive</button>
          <button class="btn ghost" onclick="closeModal()">Cancel</button>
        </div>
      </div>
    </div>`);
}
function closeModal(){ const m = document.getElementById('modal'); if(m) m.remove(); }

// send: > balance => declined; >= 1,000,000 => pending but money leaves account
function doSend(){
  const to = document.getElementById('s_to').value.trim() || 'Recipient';
  const amt = Math.abs(parseFloat(document.getElementById('s_amount').value || 0));
  if(!amt || amt <= 0){ alert('Enter a valid amount'); return; }
  const st = loadState();
  if(amt > st.balance){
    const tx = { id: 'tx_' + Math.random().toString(36).slice(2), label: 'To: '+to, type:'send', amount: amt, date: nowIso(), status:'declined', balanceAfter: st.balance };
    st.tx.push(tx); saveState(st); renderDashboard(); closeModal(); alert('Declined: insufficient funds'); return;
  }
  let status = 'successful';
  if(amt >= 1000000) status = 'pending';
  const newBal = +(st.balance - amt);
  const tx = { id: 'tx_' + Math.random().toString(36).slice(2), label: 'To: '+to, type:'send', amount: amt, date: nowIso(), status, balanceAfter: newBal };
  st.balance = newBal; st.tx.push(tx); saveState(st); renderDashboard(); closeModal();
  if(status === 'pending') alert('Dear customer, we are reviewing the transaction you made and will get back to you.');
  else alert('Transfer successful');
}

function doReceive(){
  const from = document.getElementById('r_from').value.trim() || 'Sender';
  const amt = Math.abs(parseFloat(document.getElementById('r_amount').value || 0));
  if(!amt || amt <= 0){ alert('Enter a valid amount'); return; }
  const st = loadState(); const newBal = +(st.balance + amt);
  const tx = { id: 'tx_' + Math.random().toString(36).slice(2), label: 'From: '+from, type:'receive', amount: amt, date: nowIso(), status:'successful', balanceAfter: newBal };
  st.balance = newBal; st.tx.push(tx); saveState(st); renderDashboard(); closeModal(); alert('Money received');
}

/* ---------- SETTINGS (contains About / Disclosure) ---------- */
function openSettings(){
  const st = loadState();
  const app = document.getElementById('app');
  app.insertAdjacentHTML('afterbegin', `
    <div id="modal" class="modal-backdrop">
      <div class="card modal">
        <h3>Settings</h3>
        <div class="small">Profile</div>
        <input id="p_name" class="input" value="${st.profile.name}">
        <input id="p_email" class="input" value="${st.profile.email}">
        <div class="small">New password (leave blank to keep)</div>
        <input id="p_pass" class="input" type="password" placeholder="New password">
        <div class="small">Theme</div>
        <select id="p_theme" class="input"><option value="light">Light</option><option value="dark">Dark</option></select>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn primary" onclick="saveSettings()">Save</button>
          <button class="btn ghost" onclick="closeModal()">Cancel</button>
        </div>
        <hr style="margin:12px 0;border:none;border-top:1px solid #eee">
        <div class="small"><button class="btn ghost" onclick="showAbout()">About</button></div>
      </div>
    </div>`);
  document.getElementById('p_theme').value = st.settings.theme || 'light';
}

function saveSettings(){
  const st = loadState();
  const name = document.getElementById('p_name').value.trim() || st.profile.name;
  const email = document.getElementById('p_email').value.trim() || st.profile.email;
  const newPass = document.getElementById('p_pass').value.trim();
  const theme = document.getElementById('p_theme').value;
  st.profile.name = name; st.profile.email = email; st.settings.theme = theme;
  if(newPass){
    const user = st.users.find(u => u.username === st.loggedUser) || st.users[0];
    if(user) user.password = newPass;
  }
  saveState(st);
  applyTheme(theme); closeModal(); renderDashboard();
}

// small About modal — disclosure (required)
function showAbout(){
  const app = document.getElementById('app');
  closeModal();
  app.insertAdjacentHTML('afterbegin', `
    <div id="modal" class="modal-backdrop">
      <div class="card modal">
        <h3>About</h3>
        <div class="small">This interface is a simulated banking UI used for testing and demonstration. It does not connect to real banking systems and no real money is sent or received.</div>
        <div style="display:flex;gap:8px;margin-top:12px">
          <button class="btn primary" onclick="closeModal()">OK</button>
        </div>
      </div>
    </div>`);
}

function resetDemo(){
  if(!confirm('Reset demo data to initial state?')) return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(AUTH_KEY);
  render();
}

function logout(){ setAuthed(false); const st = loadState(); st.loggedUser = null; saveState(st); renderAuth(); }

function applyTheme(t){
  const st = loadState();
  if(t === 'dark'){ document.body.style.background = 'linear-gradient(180deg,#0f1724,#071126)'; document.documentElement.style.setProperty('--nav','#04203a'); }
  else{ document.body.style.background = 'linear-gradient(180deg,#eef3fb,#f4f7fb)'; document.documentElement.style.setProperty('--nav','#0b2b57'); }
}

/* ---------- INIT ---------- */
(function init(){
  const st = loadState();
  applyTheme(st.settings.theme || 'light');
  if(isAuthed() && st.loggedUser){ renderDashboard(); } else { renderAuth(); }
})();
