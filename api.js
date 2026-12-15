const FascoAPI = {
  base: (window.FASCO_API || '').replace(/\/$/, ''),
  async call(method, path, body) {
    try {
      const r = await fetch(this.base + '/api' + path, { method, credentials: 'include', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
      let d = {}; try { d = await r.json(); } catch (e) { }
      return r.ok ? { ok: true, ...d } : { ok: false, status: r.status, error: d.error || (r.status === 404 ? 'The backend is not reachable from this address.' : 'Request failed (' + r.status + ').') };
    } catch (e) { return { ok: false, error: 'Cannot reach the server. Check that the backend is running.' }; }
  },
  get(p) { return this.call('GET', p); },
  post(p, b) { return this.call('POST', p, b || {}); },
  setUser(u) { try { localStorage.setItem('fasco-user', JSON.stringify({ first: u.first, role: u.role })); } catch (e) { } }
};
