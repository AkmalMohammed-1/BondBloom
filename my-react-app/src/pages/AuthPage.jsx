import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Sprout, Coins } from 'lucide-react';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loginBonusMsg, setLoginBonusMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoginBonusMsg('');
    setLoading(true);
    try {
      if (isLogin) {
        const data = await login(form.email, form.password);
        if (data.loginBonus) {
          setLoginBonusMsg('Daily login bonus: +5 Bloom Coins!');
        }
      } else {
        await register(form.username, form.email, form.password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="mb-4 animate-y2k-pulse flex justify-center"><Sprout size={56} style={{ color: 'var(--y2k-teal)' }} /></div>
          <h1 className="pixel-title-lg" style={{ color: '#000' }}>
            BondBloom
          </h1>
          <p className="retro-text mt-2" style={{ color: '#666' }}>
            Grow your well-being together
          </p>
        </div>

        {/* Window */}
        <div className="y2k-window">
          <div className="y2k-titlebar y2k-titlebar-blue">
            <span className="y2k-titlebar-title">{isLogin ? 'Sign In' : 'Sign Up'}</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">□</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body">
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`y2k-tab flex-1 ${isLogin ? 'y2k-tab-active' : ''}`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`y2k-tab flex-1 ${!isLogin ? 'y2k-tab-active' : ''}`}
              >
                Sign Up
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3" style={{
                background: '#ffe49a',
                border: '2px solid #000',
                color: '#000',
              }}>
                <span className="pixel-text">{error}</span>
              </div>
            )}

            {loginBonusMsg && (
              <div className="mb-4 p-3 flex items-center gap-2" style={{
                background: 'var(--nb-yellow)',
                border: '2px solid #000',
                color: '#000',
              }}>
                <Coins size={18} />
                <span className="pixel-text">{loginBonusMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="pixel-text block mb-2">Username</label>
                  <input
                    type="text"
                    value={form.username}
                    onChange={e => setForm({ ...form, username: e.target.value })}
                    className="y2k-input"
                    placeholder="Choose a username"
                    required={!isLogin}
                  />
                </div>
              )}
              <div>
                <label className="pixel-text block mb-2">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="y2k-input"
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div>
                <label className="pixel-text block mb-2">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="y2k-input"
                  placeholder="Min 6 characters"
                  required
                  minLength={6}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="y2k-btn y2k-btn-pink w-full disabled:opacity-50"
              >
                {loading ? '... Loading ...' : isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center pixel-text mt-6" style={{ color: '#666' }}>
          A social emotional ecosystem for collective well-being
        </p>
      </div>
    </div>
  );
}
