import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Home, Globe, Users, BarChart3, MessageCircle, Sprout, Leaf, TreePine, Flower2, TreeDeciduous, Coins } from 'lucide-react';
import ForestEcosystem from '../components/ForestEcosystem';

const API = 'http://localhost:5000/api';

// Map garden weather to ForestEcosystem climateState
const WEATHER_TO_CLIMATE = {
  sunny: 'Sunny',
  partly_cloudy: 'Sunny',
  cloudy: 'Rainy',
  rainy: 'Rainy',
};

const WEATHER_LABELS = {
  sunny: 'Sunny & Bright',
  partly_cloudy: 'Partly Cloudy',
  cloudy: 'Cloudy',
  rainy: 'Rainy',
};

const PLANT_ICON = {
  seedling: <Sprout size={28} style={{ color: 'var(--y2k-teal)' }} />,
  sprout: <Leaf size={28} style={{ color: 'var(--y2k-teal)' }} />,
  sapling: <TreePine size={28} style={{ color: 'var(--y2k-teal-dark)' }} />,
  bloom: <Flower2 size={28} style={{ color: 'var(--y2k-pink)' }} />,
  tree: <TreeDeciduous size={28} style={{ color: 'var(--y2k-success)' }} />,
};

const navItems = [
  { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
  { id: 'garden', label: 'Garden', icon: <Globe size={16} /> },
  { id: 'community', label: 'Community', icon: <Users size={16} /> },
  { id: 'progress', label: 'Progress', icon: <BarChart3 size={16} /> },
  { id: 'chat', label: 'Chat', icon: <MessageCircle size={16} /> }
];

export default function GardenPage({ onNavigate }) {
  const { token, user } = useAuth();
  const [garden, setGarden] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchGarden = useCallback(async () => {
    try {
      const res = await fetch(`${API}/ecosystem/garden`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setGarden(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchGarden();
    const interval = setInterval(fetchGarden, 30000);
    return () => clearInterval(interval);
  }, [fetchGarden]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="y2k-window" style={{ width: '300px' }}>
          <div className="y2k-titlebar y2k-titlebar-teal">
            <span className="y2k-titlebar-title">Loading</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">□</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body text-center py-6">
            <div className="animate-y2k-pulse mb-4 flex justify-center"><Globe size={48} style={{ color: 'var(--y2k-teal)' }} /></div>
            <p className="pixel-text">Loading Garden...</p>
          </div>
        </div>
      </div>
    );
  }

  const gardenWeather = garden?.weather || 'sunny';
  const climateState = WEATHER_TO_CLIMATE[gardenWeather] || 'Sunny';
  // Use Blooming when ecosystem health is high
  const effectiveClimate = (garden?.ecosystemHealth || 0) >= 70 && gardenWeather === 'sunny' ? 'Blooming' : climateState;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="y2k-header sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe size={24} style={{ color: 'var(--y2k-teal)' }} />
            <h1 className="pixel-title" style={{ color: 'var(--nb-yellow)' }}>Global Garden</h1>
          </div>
          <nav className="flex gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`y2k-nav-btn ${item.id === 'garden' ? 'y2k-nav-btn-active' : ''}`}
              >
                <span className="mr-1">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="px-4 py-6">
        {/* Forest Ecosystem Visualization */}
        <div className="mb-6">
          <div className="y2k-window">
            <div className="y2k-titlebar y2k-titlebar-blue">
              <span className="y2k-titlebar-title">Forest Ecosystem — {WEATHER_LABELS[gardenWeather] || 'Sunny'}</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">&square;</span>
                <span className="y2k-ctrl y2k-ctrl-close">X</span>
              </div>
            </div>
            <ForestEcosystem climateState={effectiveClimate} plants={garden?.plants || []} />
            <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: '4px solid #000', background: '#000' }}>
              <span className="pixel-text" style={{ color: 'var(--nb-yellow)' }}>
                {garden?.totalCheckIns || 0} CHECK-INS TODAY FROM {garden?.totalUsers || 0} GARDENERS
              </span>
              <span className="pixel-text flex items-center gap-1" style={{ color: 'var(--nb-yellow)' }}>
                <Coins size={14} /> {user?.points || 0} BC
              </span>
              <span className="pixel-text" style={{ color: '#fff' }}>
                COMMUNITY MOOD: {garden?.avgMoodScore || 0}/5
              </span>
            </div>
          </div>
        </div>

        {/* Ecosystem Health */}
        <div className="y2k-window mb-6">
          <div className="y2k-titlebar y2k-titlebar-teal">
            <span className="y2k-titlebar-title">Ecosystem Health</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">□</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body">
            <div className="flex items-center justify-between mb-3">
              <p className="retro-text-sm" style={{ color: '#555' }}>
                Community collective mood and growth activity
              </p>
              <span className="pixel-title" style={{ color: '#000' }}>
                {garden?.ecosystemHealth || 0}%
              </span>
            </div>
            <div className="y2k-progress">
              <div
                className="y2k-progress-fill y2k-progress-fill-green"
                style={{ width: `${garden?.ecosystemHealth || 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Plants Grid */}
        <div className="y2k-window">
          <div className="y2k-titlebar y2k-titlebar-orange">
            <span className="y2k-titlebar-title">Community Plants ({garden?.plants?.length || 0})</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">□</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {garden?.plants?.map((p, i) => (
                <div
                  key={p._id || i}
                  className="text-center p-3"
                  style={{
                    background: 'var(--y2k-panel-light)',
                    border: '2px solid var(--y2k-border)',
                    boxShadow: 'var(--y2k-outset)',
                  }}
                >
                  <div className="mb-1 flex justify-center">{PLANT_ICON[p.plant?.type] || <Sprout size={28} style={{ color: 'var(--y2k-teal)' }} />}</div>
                  <p className="pixel-text truncate">{p.username}</p>
                  <p className="pixel-text" style={{ color: '#888' }}>{p.plant?.growthPoints || 0} pts</p>
                </div>
              ))}
              {(!garden?.plants || garden.plants.length === 0) && (
                <div className="col-span-full text-center py-8">
                  <div className="mb-2 flex justify-center"><Sprout size={40} style={{ color: 'var(--y2k-teal)' }} /></div>
                  <p className="retro-text" style={{ color: '#555' }}>No plants yet. Be the first to grow!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
