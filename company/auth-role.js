(async function() {
  if (typeof supabase === 'undefined') return;

  const { createClient } = supabase;
  const db = createClient(
    'https://clabbyimqpytnpxdrujn.supabase.co',
    'sb_publishable_z1qrXiZ4CMxt3yPb7zlkaQ_dkPM7A-w'
  );

  const { data: sessionData } = await db.auth.getSession();
  if (!sessionData.session) {
    window.location.href = '/company/login.html';
    return;
  }

  const authUserId = sessionData.session.user.id;

  const { data: userData, error } = await db
    .from('company_users')
    .select('name, role, company_id')
    .eq('auth_user_id', authUserId)
    .single();

  if (error || !userData) {
    window.location.href = '/company/login.html';
    return;
  }

  const role = userData.role;
  const userName = userData.name;

  // Update sidebar name and role
  var nameEl = document.querySelector('.company-name');
  var roleEl = document.getElementById('role-label');
  if (nameEl) nameEl.textContent = userName;
  if (roleEl) {
    roleEl.textContent = role === 'admin' ? 'Company Admin' : role === 'hr' ? 'HR Manager' : 'BD Manager';
  }

  // Admin only: show role switcher
  if (role === 'admin') {
    var switcher = document.getElementById('roleSwitcher');
    if (switcher) switcher.style.display = 'flex';
  }

  // HR and BD: show correct nav only
  if (role !== 'admin') {
    var navAdmin = document.getElementById('nav-admin');
    var navHr = document.getElementById('nav-hr');
    var navBd = document.getElementById('nav-bd');
    if (navAdmin) navAdmin.style.display = 'none';
    if (navHr) navHr.style.display = 'none';
    if (navBd) navBd.style.display = 'none';

    if (role === 'hr' && navHr) navHr.style.display = 'block';
    if (role === 'bd' && navBd) navBd.style.display = 'block';
  }

  // Logout override
  window.doLogout = async function() {
    if (!confirm('Are you sure you want to logout?')) return;
    await db.auth.signOut();
    window.location.href = '/company/login.html';
  };

})();
