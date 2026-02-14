import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Home, Globe, Users, BarChart3, MessageCircle, Sprout, Leaf, TreePine, Flower2, TreeDeciduous, Smile, CloudSun, Heart, Zap, AlertCircle, CloudRain, Flame, Moon, Meh, TrendingUp, CheckCircle } from 'lucide-react';
import NotificationBar from '../components/NotificationBar';

const API = 'http://localhost:5000/api';

const MOOD_ICON = {
  happy: <Smile size={20} style={{ color: 'var(--y2k-orange)' }} />,
  calm: <CloudSun size={20} style={{ color: 'var(--y2k-teal)' }} />,
  grateful: <Heart size={20} style={{ color: 'var(--y2k-pink)' }} />,
  energetic: <Zap size={20} style={{ color: 'var(--y2k-orange)' }} />,
  anxious: <AlertCircle size={20} style={{ color: '#000' }} />,
  sad: <CloudRain size={20} style={{ color: 'var(--y2k-blue)' }} />,
  angry: <Flame size={20} style={{ color: '#000' }} />,
  tired: <Moon size={20} style={{ color: '#888' }} />,
};

const PLANT_STAGES = [
  { name: 'Seedling', icon: <Sprout size={28} style={{ color: 'var(--y2k-teal)' }} />, points: 0 },
  { name: 'Sprout', icon: <Leaf size={28} style={{ color: 'var(--y2k-teal)' }} />, points: 50 },
  { name: 'Sapling', icon: <TreePine size={28} style={{ color: 'var(--y2k-teal-dark)' }} />, points: 150 },
  { name: 'Bloom', icon: <Flower2 size={28} style={{ color: 'var(--y2k-pink)' }} />, points: 300 },
  { name: 'Tree', icon: <TreeDeciduous size={28} style={{ color: 'var(--y2k-success)' }} />, points: 500 },
];

const navItems = [
  { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
  { id: 'garden', label: 'Garden', icon: <Globe size={16} /> },
  { id: 'community', label: 'Community', icon: <Users size={16} /> },
  { id: 'progress', label: 'Progress', icon: <BarChart3 size={16} /> },
  { id: 'chat', label: 'Chat', icon: <MessageCircle size={16} /> }
];

function StatCard({ icon, label, value }) {
  return (
    <div className="y2k-stat">
      <div className="mb-1 flex justify-center">{icon}</div>
      <div className="y2k-stat-value">{value}</div>
      <div className="y2k-stat-label">{label}</div>
    </div>
  );
}

export default function ProgressPage({ onNavigate }) {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [moods, setMoods] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    const res = await fetch(`${API}/ecosystem/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setStats(await res.json());
  }, [token]);

  const fetchMoodHistory = useCallback(async () => {
    const res = await fetch(`${API}/moods/history?days=30`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setMoods(await res.json());
  }, [token]);

  useEffect(() => {
    // Fetch initial data from external API
    // eslint-disable-next-line react-hooks/set-state-in-effect
    Promise.all([fetchStats(), fetchMoodHistory()]).finally(() => setLoading(false));
  }, [fetchStats, fetchMoodHistory]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="y2k-window" style={{ width: '300px' }}>
          <div className="y2k-titlebar y2k-titlebar-orange">
            <span className="y2k-titlebar-title">Loading</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">□</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body text-center py-6">
            <div className="animate-y2k-pulse mb-4 flex justify-center"><BarChart3 size={48} style={{ color: 'var(--y2k-orange)' }} /></div>
            <p className="pixel-text">Loading Progress...</p>
          </div>
        </div>
      </div>
    );
  }

  const moodTrend = stats?.moodTrend || [];

  return (
    <div className="min-h-screen">
      <NotificationBar />

      {/* Header */}
      <header className="y2k-header sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 size={24} style={{ color: 'var(--y2k-orange)' }} />
            <h1 className="pixel-title" style={{ color: 'var(--nb-yellow)' }}>Progress</h1>
          </div>
          <nav className="flex gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`y2k-nav-btn ${item.id === 'progress' ? 'y2k-nav-btn-active' : ''}`}
              >
                <span className="mr-1">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="px-4 py-6">
        {/* Top Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard icon={<Flame size={24} style={{ color: 'var(--y2k-orange)' }} />} label="Day Streak" value={stats?.streak || 0} />
          <StatCard icon={<TrendingUp size={24} style={{ color: 'var(--y2k-teal)' }} />} label="Task Rate" value={`${stats?.taskCompletion?.rate || 0}%`} />
          <StatCard icon={<CheckCircle size={24} style={{ color: 'var(--y2k-success)' }} />} label="Tasks Done" value={stats?.taskCompletion?.completed || 0} />
          <StatCard icon={<Sprout size={24} style={{ color: 'var(--y2k-teal)' }} />} label="Growth Pts" value={stats?.plant?.growthPoints || 0} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Mood Trend */}
          <div className="y2k-window">
            <div className="y2k-titlebar y2k-titlebar-teal">
              <span className="y2k-titlebar-title">Weekly Mood Trend</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">□</span>
                <span className="y2k-ctrl y2k-ctrl-close">X</span>
              </div>
            </div>
            <div className="y2k-window-body">
              {moodTrend.length > 0 ? (
                <div className="space-y-2">
                  {moodTrend.map((m, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="pixel-text w-20" style={{ color: '#888' }}>
                        {new Date(m.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <span>{MOOD_ICON[m.mood] || <Meh size={20} style={{ color: '#888' }} />}</span>
                      <div className="flex-1">
                        <div className="y2k-progress" style={{ height: '12px' }}>
                          <div
                            className={`y2k-progress-fill ${
                              m.score >= 4 ? 'y2k-progress-fill-green' : m.score >= 3 ? 'y2k-progress-fill-orange' : ''
                            }`}
                            style={{ width: `${(m.score / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                      <span className="pixel-text">{m.score}/5</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="retro-text" style={{ color: '#888' }}>
                    No mood data yet. Start checking in!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Plant Evolution */}
          <div className="y2k-window">
            <div className="y2k-titlebar y2k-titlebar-blue">
              <span className="y2k-titlebar-title">Plant Evolution</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">□</span>
                <span className="y2k-ctrl y2k-ctrl-close">X</span>
              </div>
            </div>
            <div className="y2k-window-body space-y-3">
              {PLANT_STAGES.map((stage, i) => {
                const currentPts = stats?.plant?.growthPoints || 0;
                const reached = currentPts >= stage.points;
                const isCurrent = stats?.plant?.type === stage.name.toLowerCase();
                return (
                  <div
                    key={i}
                    className="flex items-center gap-4 p-3"
                    style={{
                      background: isCurrent ? 'rgba(255, 209, 102, 0.2)' : reached ? 'var(--y2k-panel-light)' : '#eee',
                      border: isCurrent ? '3px solid #000' : '2px solid var(--y2k-border)',
                      boxShadow: isCurrent ? 'var(--y2k-shadow-sm)' : 'none',
                      opacity: reached ? 1 : 0.5,
                    }}
                  >
                    <span className={isCurrent ? 'animate-y2k-pulse' : ''}>{stage.icon}</span>
                    <div className="flex-1">
                      <p className="retro-text-sm" style={{ color: reached ? 'var(--y2k-text-dark)' : '#aaa' }}>
                        {stage.name}
                      </p>
                      <p className="pixel-text" style={{ color: '#888' }}>
                        {stage.points} points required
                      </p>
                    </div>
                    {reached && !isCurrent && (
                      <span className="pixel-text" style={{ color: 'var(--y2k-success)' }}>[ OK ]</span>
                    )}
                    {isCurrent && <span className="y2k-badge">Current</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reflection History */}
          <div className="lg:col-span-2 y2k-window">
            <div className="y2k-titlebar y2k-titlebar-pink">
              <span className="y2k-titlebar-title">Reflection History</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">□</span>
                <span className="y2k-ctrl y2k-ctrl-close">X</span>
              </div>
            </div>
            <div className="y2k-window-body">
              {moods.filter(m => m.reflection).length > 0 ? (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {moods.filter(m => m.reflection).map(m => (
                    <div key={m._id} className="flex items-start gap-3 p-3" style={{
                      background: 'var(--y2k-panel-light)',
                      border: '2px solid var(--y2k-border)',
                      boxShadow: 'var(--y2k-outset)',
                    }}>
                      <span>{MOOD_ICON[m.mood] || <Meh size={20} style={{ color: '#888' }} />}</span>
                      <div className="flex-1">
                        <p className="retro-text-sm">{m.reflection}</p>
                        <p className="pixel-text mt-1" style={{ color: '#888' }}>
                          {new Date(m.date).toLocaleDateString('en', {
                            weekday: 'long', month: 'long', day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="retro-text" style={{ color: '#888' }}>
                    No reflections yet. Add one during your next check-in!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
