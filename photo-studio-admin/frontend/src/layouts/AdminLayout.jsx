import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar.jsx';
import api, { clearAdminCredentials, setAdminCredentials } from '../services/api.js';

export default function AdminLayout({ children }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/auth/session')
      .then(() => setAuthenticated(true))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  async function signIn(event) {
    event.preventDefault();
    setError('');
    setAdminCredentials(username, password);
    try {
      await api.get('/auth/session');
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      clearAdminCredentials();
      setError(err.message || 'Sign-in failed. Check your credentials and try again.');
    }
  }

  function signOut() {
    clearAdminCredentials();
    setAuthenticated(false);
    setPassword('');
  }

  if (checking) return <main className="grid-backdrop" style={{ minHeight: '100vh' }} />;
  if (!authenticated) return (
    <main className="grid-backdrop" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <form onSubmit={signIn} style={{ width: 'min(100%, 420px)', padding: 32, background: 'white', borderRadius: 16, boxShadow: '0 12px 40px #0001' }}>
        <h1 style={{ marginTop: 0 }}>Admin sign in</h1>
        <label style={{ display: 'block', marginBottom: 16 }}>Username<input autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} style={{ display: 'block', width: '100%', padding: 12, marginTop: 6 }} /></label>
        <label style={{ display: 'block', marginBottom: 16 }}>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} style={{ display: 'block', width: '100%', padding: 12, marginTop: 6 }} /></label>
        {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Sign in</button>
      </form>
    </main>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main className="grid-backdrop" style={{ flex: 1, padding: '32px 40px 60px', minWidth: 0 }}>
        <div style={{ maxWidth: 1180, margin: '0 auto 18px', display: 'flex', justifyContent: 'flex-end' }}><button className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button></div>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>{children}</div>
      </main>
    </div>
  );
}
