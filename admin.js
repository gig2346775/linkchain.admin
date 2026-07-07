// ==========================================================
// Linkchain Admin — only the account matching CONFIG.adminUid
// can view this data. Enforced server-side by Firestore rules,
// not just by this client-side check.
// ==========================================================

let auth = null;
let db = null;

const loginPanel = document.getElementById('loginPanel');
const loginForm = document.getElementById('loginForm');
const loginStatus = document.getElementById('loginStatus');
const dashboard = document.getElementById('dashboard');
const usersSection = document.getElementById('usersSection');
const usersList = document.getElementById('usersList');
const statUsers = document.getElementById('statUsers');
const logoutBtn = document.getElementById('logoutBtn');
const userDetailPanel = document.getElementById('userDetailPanel');
const userDetailTitle = document.getElementById('userDetailTitle');
const userDetailBalance = document.getElementById('userDetailBalance');
const userDetailTx = document.getElementById('userDetailTx');
const closeDetailBtn = document.getElementById('closeDetailBtn');
const toast = document.getElementById('toast');

init();

function init() {
  if (!CONFIG.firebaseConfig || CONFIG.firebaseConfig.apiKey.startsWith('YOUR_')) {
    loginStatus.textContent = 'Firebase is not configured in config.js yet.';
    return;
  }
  firebase.initializeApp(CONFIG.firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();

  loginForm.addEventListener('submit', handleLogin);
  logoutBtn.addEventListener('click', () => auth.signOut());
  closeDetailBtn.addEventListener('click', () => (userDetailPanel.hidden = true));

  auth.onAuthStateChanged((user) => {
    if (user && CONFIG.adminUid && user.uid === CONFIG.adminUid) {
      showDashboard();
    } else if (user) {
      // Signed in, but not the admin account — do not show any data.
      auth.signOut();
      loginStatus.textContent = 'This account is not authorized for admin access.';
    } else {
      showLogin();
    }
  });
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;
  loginStatus.textContent = 'Signing in…';
  try {
    await auth.signInWithEmailAndPassword(email, password);
  } catch (err) {
    console.error(err);
    loginStatus.textContent = 'Incorrect email or password.';
  }
}

function showLogin() {
  loginPanel.hidden = false;
  dashboard.hidden = true;
  usersSection.hidden = true;
  logoutBtn.hidden = true;
}

function showDashboard() {
  loginPanel.hidden = true;
  dashboard.hidden = false;
  usersSection.hidden = false;
  logoutBtn.hidden = false;
  loadUsers();
}

async function loadUsers() {
  try {
    const snapshot = await db.collection('solUsers').get();
    statUsers.textContent = snapshot.size;

    if (snapshot.empty) {
      usersList.innerHTML = `<li class="history-empty">No users yet.</li>`;
      return;
    }

    usersList.innerHTML = snapshot.docs.map((doc) => {
      const u = doc.data();
      return `
        <li class="history-item" style="cursor:pointer" data-uid="${doc.id}">
          <div class="h-left">
            <span class="h-amount">${shortAddress(u.walletAddress || '—')}</span>
            <span class="h-to">${doc.id}</span>
          </div>
          <span class="h-status">View →</span>
        </li>
      `;
    }).join('');

    usersList.querySelectorAll('[data-uid]').forEach((el) => {
      el.addEventListener('click', () => openUserDetail(el.dataset.uid));
    });
  } catch (err) {
    console.error(err);
    showToast('Could not load users — check Firestore rules');
  }
}

async function openUserDetail(uid) {
  userDetailTitle.textContent = `User ${uid.slice(0, 8)}…`;
  userDetailBalance.textContent = 'Loading…';
  userDetailTx.innerHTML = '';
  userDetailPanel.hidden = false;

  try {
    const balSnap = await db.collection('solUsers').doc(uid).collection('balances').get();
    if (balSnap.empty) {
      userDetailBalance.textContent = 'No synced balance yet.';
    } else {
      userDetailBalance.textContent = balSnap.docs.map((d) => {
        const b = d.data();
        return `${b.amount} ${b.symbol}`;
      }).join(' · ');
    }

    const txSnap = await db.collection('solUsers').doc(uid).collection('transactions')
      .orderBy('createdAt', 'desc').limit(20).get();

    if (txSnap.empty) {
      userDetailTx.innerHTML = `<li class="history-empty">No transactions.</li>`;
    } else {
      userDetailTx.innerHTML = txSnap.docs.map((d) => {
        const t = d.data();
        return `
          <li class="history-item ${t.status}">
            <div class="h-left">
              <span class="h-amount">−${t.amount} ${t.symbol}</span>
              <span class="h-to">to ${shortAddress(t.toAddress)}</span>
            </div>
            <span class="h-status">${t.status}</span>
          </li>
        `;
      }).join('');
    }
  } catch (err) {
    console.error(err);
    userDetailBalance.textContent = 'Could not load this user\'s data.';
  }
}

function shortAddress(addr) {
  if (!addr || addr.length < 10) return addr || '';
  return addr.slice(0, 4) + '…' + addr.slice(-4);
}

let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}
