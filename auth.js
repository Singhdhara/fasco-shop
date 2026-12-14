/* Auth adapter: sign up / sign in need a backend, so they report that honestly for now.
   The reset steps only drive the screens. Swap these methods for the real backend later. */
const FascoAuth = {
  async signUp(d) { return { ok: false, error: 'Account creation will work once the backend is connected (next step).' }; },
  async signIn(d) { return { ok: false, error: 'Sign in will work once the backend is connected (next step).' }; },
  async requestReset(d) { return { ok: true }; },
  async confirmCode(code) { return { ok: true }; },
  async setPassword(p) { return { ok: true }; }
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
  if (location.search.includes('reset=1')) say('Password updated (demo). Please sign in.', true);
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
    location.href = { forgot: 'confirm.html', confirm: 'newpass.html', newpass: 'login.html?reset=1' }[flow];
  });
}
document.querySelectorAll('[data-social]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.social === 'email') { const f = form && (form.first || form.email); f && f.focus(); return; }
  say('Google sign-in will work once the backend is connected (next step).');
}));
const rs = $('#resend'); if (rs) rs.onclick = () => say('A new code has been sent (demo).', true);
