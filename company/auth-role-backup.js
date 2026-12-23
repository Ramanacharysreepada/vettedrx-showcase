(async function() {
  const { createClient } = supabase;
  const db = createClient(
    'https://clabbyimqpytnpxdrujn.supabase.co',
    'sb_publishable_z1qrXiZ4CMxt3yPb7zlkaQ_dkPM7A-w'
  );

  // Check session
  const { data: sessionData } = await db.auth.getSession();
  if (!sessionData.session) {
    window.location.href = '/company/login.html';
    return;
  }

  const authUserId = sessionData.session.user.id;

  // Get role from company_users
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
  const nameEl = document.querySelector('.company-name');
  const roleEl = document.getElementById('role-label');
  if (nameEl) nameEl.textContent = userName;
  if (roleEl) roleEl.textContent = role === 'admin' ? 'Company Admin' : role === 'hr' ? 'HR Manager' : 'BD Manager';

  // Switch to correct role tab automatically
  const roleMap = { admin: 'admin', hr: 'hr', bd: 'bd' };
  const targetRole = roleMap[role];
  if (targetRole) {
    const roleBtn = document.querySelector('.role-btn[onclick*="' + targetRole + '"]');
    if (roleBtn) {
      switchRole(targetRole, roleBtn);
    }
  }

  // Hide role switcher for HR and BD — they should not switch roles
  if (role !== 'admin') {
    const switcher = document.querySelector('.role-switcher');
    if (switcher) switcher.style.display = 'none';
  }

  // Audit log — record login
  await db.from('audit_logs').insert({
    company_id: userData.company_id,
    user_name: userName,
    user_role: role,
    action: 'LOGIN',
    details: { timestamp: new Date().toISOString() },
    ip_address: 'client'
  });

  // Logout function
  window.doLogout = async function() {
    await db.from('audit_logs').insert({
      company_id: userData.company_id,
      user_name: userName,
      user_role: role,
      action: 'LOGOUT',
      details: { timestamp: new Date().toISOString() },
      ip_address: 'client'
    });
    await db.auth.signOut();
    window.location.href = '/company/login.html';
  };

})();
