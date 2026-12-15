const FascoAuth = {
  async signUp(d) { const r = await FascoAPI.post('/auth/signup', { first: d.first, last: d.last, email: d.email, phone: d.phone, password: d.password }); if (r.ok) FascoAPI.setUser(r.user); return r; },
  async signIn(d) { const r = await FascoAPI.post('/auth/login', { email: d.email, password: d.password }); if (r.ok) FascoAPI.setUser(r.user); return r; },
  async requestReset(d) { sessionStorage.setItem('fasco-reset-email', d.email.trim().toLowerCase()); return FascoAPI.post('/auth/forgot', { email: d.email }); },
  async confirmCode(code) { const r = await FascoAPI.post('/auth/confirm', { email: sessionStorage.getItem('fasco-reset-email') || '', code }); if (r.ok) sessionStorage.setItem('fasco-reset-token', r.token); return r; },
  async setPassword(p) { const r = await FascoAPI.post('/auth/reset', { token: sessionStorage.getItem('fasco-reset-token') || '', password: p }); if (r.ok) { sessionStorage.removeItem('fasco-reset-token'); sessionStorage.removeItem('fasco-reset-email'); } return r; }
};
const $ = s => document.querySelector(s), form = $('form'), msg = $('#msg');
const say = (t, ok) => { msg.textContent = t || ''; msg.className = 'msg' + (ok ? ' ok' : ''); };
const mailOk = v => /^\S+@\S+\.\S+$/.test(v), phoneOk = v => !v || /^\+?[\d\s-]{7,15}$/.test(v);
const rules = {
  first: v => v.trim().length > 0, last: v => v.trim().length > 0, email: mailOk, phone: phoneOk,
  password: v => v.length >= 8, confirm: (v, f) => v === f.password.value && v.length >= 8,
  code: v => /^\d{4,8}$/.test(v.trim()), newpass: v => v.length >= 8, newconfirm: (v, f) => v === f.newpass.value && v.length >= 8
};
const need = { signup: ['first', 'last', 'email', 'phone', 'password', 'confirm'], login: ['email', 'password'], forgot: ['first', 'last', 'email', 'phone'], confirm: ['code'], newpass: ['newpass', 'newconfirm'] };
const hint = { password: 'Password must be at least 8 characters.', confirm: 'Passwords must match (8+ characters).', newpass: 'Password must be at least 8 characters.', newconfirm: 'Passwords must match.', code: 'Enter the numeric confirmation code.', email: 'Enter a valid email address.', phone: 'Enter a valid phone number.' };
if (form) {
  const flow = form.dataset.flow;
  if (location.search.includes('reset=1')) say('Password updated. Please sign in.', true);
  form.addEventListener('input', e => e.target.classList.remove('bad'));
  form.addEventListener('submit', async e => {
    e.preventDefault(); say('');
    const bad = need[flow].filter(n => !rules[n](form[n].value, form));
    need[flow].forEach(n => form[n].classList.toggle('bad', bad.includes(n)));
    if (bad.length) { say(hint[bad[0]] || 'Please fill in the highlighted fields.'); form[bad[0]].focus(); return; }
    const btn = form.querySelector('.b'); btn.disabled = true;
    const d = Object.fromEntries(new FormData(form));
    const r = await ({ signup: FascoAuth.signUp, login: FascoAuth.signIn, forgot: FascoAuth.requestReset, confirm: () => FascoAuth.confirmCode(d.code), newpass: () => FascoAuth.setPassword(d.newpass) }[flow])(d);
    btn.disabled = false;
    if (!r.ok) return say(r.error || 'Something went wrong.');
    if (flow === 'signup' || flow === 'login') say(flow === 'signup' ? 'Account created. Welcome!' : 'Signed in.', true);
    location.href = { signup: 'index.html', login: 'index.html', forgot: 'confirm.html', confirm: 'newpass.html', newpass: 'login.html?reset=1' }[flow];
  });
}
document.querySelectorAll('[data-social]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.social === 'email') { const f = form && (form.first || form.email); f && f.focus(); return; }
  say('Google sign-in is not set up yet. Please use email.');
}));
const rs = $('#resend'); if (rs) rs.onclick = async () => { const r = await FascoAPI.post('/auth/forgot', { email: sessionStorage.getItem('fasco-reset-email') || '' }); say(r.ok ? 'A new code has been sent.' : r.error, r.ok); };
if (form && form.dataset.flow === 'confirm' && !sessionStorage.getItem('fasco-reset-email')) location.href = 'forgot.html';
if (form && form.dataset.flow === 'newpass' && !sessionStorage.getItem('fasco-reset-token')) location.href = 'forgot.html';
