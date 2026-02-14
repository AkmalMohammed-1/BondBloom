import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Home, Globe, Users, BarChart3, MessageCircle, Sprout, Leaf, TreePine, Flower2, TreeDeciduous, Droplets, Heart, Zap, Inbox, Sparkles, ThumbsUp, Coins, ShoppingBag, MessagesSquare } from 'lucide-react';
import NotificationBar from '../components/NotificationBar';

const API = 'http://localhost:5000/api';

const PLANT_ICON = {
  seedling: <Sprout size={40} style={{ color: 'var(--y2k-teal)' }} />,
  sprout: <Leaf size={40} style={{ color: 'var(--y2k-teal)' }} />,
  sapling: <TreePine size={40} style={{ color: 'var(--y2k-teal-dark)' }} />,
  bloom: <Flower2 size={40} style={{ color: 'var(--y2k-pink)' }} />,
  tree: <TreeDeciduous size={40} style={{ color: 'var(--y2k-success)' }} />,
};

const navItems = [
  { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
  { id: 'garden', label: 'Garden', icon: <Globe size={16} /> },
  { id: 'community', label: 'Community', icon: <Users size={16} /> },
  { id: 'progress', label: 'Progress', icon: <BarChart3 size={16} /> },
  { id: 'chat', label: 'Chat', icon: <MessageCircle size={16} /> }
];

export default function CommunityPage({ onNavigate }) {
  const { user, token, refreshUser } = useAuth();
  const { emit } = useSocket();
  const [users, setUsers] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [received, setReceived] = useState([]);
  const [gratMsg, setGratMsg] = useState('');
  const [activeUser, setActiveUser] = useState(null);
  const [tab, setTab] = useState('community');
  const [gratitudePosts, setGratitudePosts] = useState([]);
  const [newGratitude, setNewGratitude] = useState('');
  const [shopOpen, setShopOpen] = useState(false);
  const [catalog, setCatalog] = useState([]);

  const wallet = user?.points || 0;
  const owned = user?.cosmetics || { skins: [], particles: [], pots: [] };

  const fetchCommunity = useCallback(async () => {
    const res = await fetch(`${API}/social/community`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setUsers(await res.json());
  }, [token]);

  const fetchSuggested = useCallback(async () => {
    const res = await fetch(`${API}/social/suggested`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setSuggested(await res.json());
  }, [token]);

  const fetchReceived = useCallback(async () => {
    const res = await fetch(`${API}/social/received`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setReceived(await res.json());
  }, [token]);

  const fetchGratitudePosts = useCallback(async () => {
    const res = await fetch(`${API}/gratitude`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setGratitudePosts(await res.json());
  }, [token]);

  const fetchCatalog = useCallback(async () => {
    const res = await fetch(`${API}/store/catalog`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setCatalog(data.catalog || []);
    }
  }, [token]);

  useEffect(() => {
    // Fetch initial data from external API
    void fetchCommunity(); // eslint-disable-line react-hooks/set-state-in-effect
    void fetchReceived();
    void fetchGratitudePosts();
    void fetchSuggested();
    void fetchCatalog();
  }, [fetchCommunity, fetchReceived, fetchGratitudePosts, fetchSuggested, fetchCatalog]);

  const waterPlant = async (targetId) => {
    const COST = 5;
    if (wallet < COST) return alert('Not enough Bloom Coins to water (5 BC).');
    const res = await fetch(`${API}/social/water/${targetId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      emit('plant_watered', {
        targetUserId: targetId,
        fromUsername: user.username
      });
      fetchCommunity();
      refreshUser();
    }
  };

  const sendGratitude = async (targetId) => {
    if (!gratMsg.trim()) return;
    const res = await fetch(`${API}/social/gratitude/${targetId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: gratMsg })
    });
    if (res.ok) {
      emit('gratitude_sent', {
        targetUserId: targetId,
        fromUsername: user.username,
        message: gratMsg
      });
      setGratMsg('');
      setActiveUser(null);
    }
  };

  const sendBoost = async (targetId) => {
    const COST = 8;
    if (wallet < COST) return alert('Not enough Bloom Coins to boost (8 BC).');
    const res = await fetch(`${API}/social/boost/${targetId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message: 'Sending positive energy!' })
    });
    if (res.ok) {
      emit('energy_boost_sent', {
        targetUserId: targetId,
        fromUsername: user.username
      });
      fetchCommunity();
      refreshUser();
    }
  };

  const postGratitude = async () => {
    if (!newGratitude.trim()) return;
    const res = await fetch(`${API}/gratitude`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ content: newGratitude.trim() })
    });
    if (res.ok) {
      setNewGratitude('');
      fetchGratitudePosts();
    }
  };

  const toggleLike = async (postId) => {
    const res = await fetch(`${API}/gratitude/${postId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) fetchGratitudePosts();
  };

  const purchaseItem = async (itemId) => {
    const res = await fetch(`${API}/store/purchase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ itemId })
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.message || 'Could not purchase');
      return;
    }
    refreshUser();
  };

  const equipItem = async (itemId, type) => {
    const res = await fetch(`${API}/store/equip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ itemId, type })
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.message || 'Could not equip');
      return;
    }
    refreshUser();
  };

  const startDm = (target) => {
    if (!user?._id) return;
    const room = ['dm', user._id, target._id].sort().join('-');
    localStorage.setItem('bb_dm_target', JSON.stringify({ room, username: target.username }));
    onNavigate('chat');
  };

  return (
    <div className="min-h-screen">
      <NotificationBar />

      {/* Header */}
      <header className="y2k-header sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users size={24} style={{ color: 'var(--y2k-teal)' }} />
            <h1 className="pixel-title" style={{ color: 'var(--nb-yellow)' }}>Community</h1>
          </div>
          <nav className="flex gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`y2k-nav-btn ${item.id === 'community' ? 'y2k-nav-btn-active' : ''}`}
              >
                <span className="mr-1">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="y2k-window mb-4">
          <div className="y2k-titlebar y2k-titlebar-blue">
            <span className="y2k-titlebar-title" style={{ fontSize: '1.1rem' }}>Bloom Coins & Cosmetics</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">&square;</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Coins size={20} style={{ color: '#000' }} />
                <span className="pixel-text" style={{ fontSize: '1rem' }}>Bloom Coins: {wallet}</span>
              </div>
              <div className="flex gap-2">
                <button className="y2k-btn y2k-btn-teal y2k-btn-sm" onClick={() => setShopOpen(true)}>
                  <ShoppingBag size={14} className="inline mr-1" /> Open Shop
                </button>
                <button className="y2k-btn y2k-btn-sm" onClick={fetchCommunity} style={{ background: '#fff', color: '#000' }}>
                  Refresh
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" style={{ borderTop: '2px solid #000', paddingTop: '10px' }}>
              <div>
                <p className="pixel-text mb-1" style={{ color: '#000', fontSize: '0.8rem' }}>EARN</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Daily Tasks: 5-20 BC</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Mood Check-in: 15 BC</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Send Gratitude: 10 BC</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Daily Login: 5 BC</p>
              </div>
              <div>
                <p className="pixel-text mb-1" style={{ color: '#000', fontSize: '0.8rem' }}>SPEND</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Water a Plant: 5 BC</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Energy Boost: 8 BC</p>
                <p className="retro-text-sm" style={{ color: '#555' }}>Shop Items: 10-35 BC</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('community')}
            className={`y2k-tab ${tab === 'community' ? 'y2k-tab-active' : ''}`}
          >
            <Sprout size={14} className="inline mr-1" /> Community Garden
          </button>
          <button
            onClick={() => setTab('received')}
            className={`y2k-tab ${tab === 'received' ? 'y2k-tab-active' : ''}`}
          >
            <Inbox size={14} className="inline mr-1" /> Received ({received.length})
          </button>
          <button
            onClick={() => setTab('gratitude')}
            className={`y2k-tab ${tab === 'gratitude' ? 'y2k-tab-active' : ''}`}
          >
            <Sparkles size={14} className="inline mr-1" /> Gratitude Wall
          </button>
        </div>

        {tab === 'community' ? (
          <>
            <div className="y2k-window mb-4">
              <div className="y2k-titlebar y2k-titlebar-orange" style={{ padding: '6px 10px' }}>
                <span className="y2k-titlebar-title" style={{ fontSize: '1rem' }}>Suggested Gardeners</span>
              </div>
              <div className="y2k-window-body flex gap-3 overflow-x-auto pb-2">
                {suggested.map(s => (
                  <div key={s._id} className="min-w-[180px] p-3" style={{ border: '2px solid var(--y2k-border)', boxShadow: 'var(--y2k-outset)', background: 'var(--y2k-panel-light)' }}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="pixel-text" style={{ color: '#000' }}>{s.username}</span>
                      <span className="pixel-text" style={{ color: '#555' }}>{s.streak || 0}d</span>
                    </div>
                    <div className="mb-2 flex justify-center">{PLANT_ICON[s.plant?.type] || <Sprout size={28} style={{ color: 'var(--y2k-teal)' }} />}</div>
                    <p className="retro-text-sm" style={{ color: '#555' }}>{s.plant?.growthPoints || 0} pts</p>
                    <button
                      onClick={() => startDm(s)}
                      className="y2k-btn y2k-btn-sm mt-2 w-full"
                      style={{ background: '#fff', color: '#000', borderStyle: 'dashed' }}
                    >
                      <MessagesSquare size={14} className="inline mr-1" /> Message
                    </button>
                  </div>
                ))}
                {suggested.length === 0 && (
                  <p className="retro-text" style={{ color: '#888' }}>No suggestions yet.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(u => (
              <div key={u._id} className="y2k-window">
                <div className="y2k-titlebar y2k-titlebar-teal" style={{ padding: '4px 8px' }}>
                  <span className="y2k-titlebar-title" style={{ fontSize: '0.75rem' }}>{u.username}</span>
                  <div className="y2k-controls">
                    <span className="y2k-ctrl">_</span>
                    <span className="y2k-ctrl">&square;</span>
                    <span className="y2k-ctrl y2k-ctrl-close">X</span>
                  </div>
                </div>
                <div className="y2k-window-body">
                  <div className="text-center mb-4">
                    <div className="mb-2 animate-y2k-pulse flex justify-center">{PLANT_ICON[u.plant?.type] || <Sprout size={40} style={{ color: 'var(--y2k-teal)' }} />}</div>
                    <p className="pixel-text" style={{ color: '#555' }}>
                      {u.plant?.growthPoints || 0} pts | {u.streak || 0} day streak
                    </p>
                  </div>

                  {/* Health Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between pixel-text mb-1" style={{ color: '#555' }}>
                      <span>Plant Health</span>
                      <span>{u.plant?.health || 0}%</span>
                    </div>
                    <div className="y2k-progress" style={{ height: '14px' }}>
                      <div
                        className="y2k-progress-fill y2k-progress-fill-green"
                        style={{ width: `${u.plant?.health || 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => waterPlant(u._id)}
                      className="y2k-btn y2k-btn-teal y2k-btn-sm flex-1"
                      disabled={wallet < 5}
                    >
                      <Droplets size={14} className="inline mr-1" /> Water (5 BC)
                    </button>
                    <button
                      onClick={() => setActiveUser(activeUser === u._id ? null : u._id)}
                      className="y2k-btn y2k-btn-pink y2k-btn-sm flex-1"
                    >
                      <Heart size={14} className="inline mr-1" /> Thanks
                    </button>
                    <button
                      onClick={() => sendBoost(u._id)}
                      className="y2k-btn y2k-btn-sm flex-1"
                      style={{ background: 'var(--nb-yellow)', color: '#000' }}
                      disabled={wallet < 8}
                    >
                      <Zap size={14} className="inline mr-1" /> Boost (8 BC)
                    </button>
                  </div>

                  <button
                    onClick={() => startDm(u)}
                    className="y2k-btn y2k-btn-sm mt-2 w-full"
                    style={{ background: '#fff', color: '#000', borderStyle: 'dashed' }}
                  >
                    <MessagesSquare size={14} className="inline mr-1" /> Message
                  </button>

                  {/* Gratitude Input */}
                  {activeUser === u._id && (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={gratMsg}
                        onChange={e => setGratMsg(e.target.value)}
                        placeholder="Write a note..."
                        className="y2k-input flex-1"
                        style={{ fontSize: '16px', padding: '6px 10px' }}
                        maxLength={200}
                      />
                      <button
                        onClick={() => sendGratitude(u._id)}
                        className="y2k-btn y2k-btn-pink y2k-btn-sm"
                      >
                        Send
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {users.length === 0 && (
              <div className="col-span-full text-center py-12">
                <div className="mb-3 flex justify-center"><Users size={48} style={{ color: '#888' }} /></div>
                <p className="retro-text" style={{ color: '#888' }}>
                  No other gardeners yet. Invite friends to join!
                </p>
              </div>
            )}
            </div>
          </>
        ) : tab === 'received' ? (
          /* Received Interactions */
          <div className="y2k-window">
            <div className="y2k-titlebar y2k-titlebar-pink">
              <span className="y2k-titlebar-title">Received Interactions</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">&square;</span>
                <span className="y2k-ctrl y2k-ctrl-close">X</span>
              </div>
            </div>
            <div className="y2k-window-body space-y-3">
              {received.map(r => (
                <div key={r._id} className="flex items-center gap-4 p-3" style={{
                  background: 'var(--y2k-panel-light)',
                  border: '2px solid var(--y2k-border)',
                  boxShadow: 'var(--y2k-outset)',
                }}>
                  <span>
                    {r.type === 'water' ? <Droplets size={20} style={{ color: 'var(--y2k-teal)' }} /> : r.type === 'gratitude' ? <Heart size={20} style={{ color: 'var(--y2k-pink)' }} /> : <Zap size={20} style={{ color: 'var(--y2k-orange)' }} />}
                  </span>
                  <div className="flex-1">
                    <p className="retro-text-sm">
                      <span style={{ color: '#000', fontWeight: 'bold' }}>{r.from?.username}</span>
                      {r.type === 'water' && ' watered your plant'}
                      {r.type === 'gratitude' && ' sent you gratitude'}
                      {r.type === 'energy_boost' && ' sent you an energy boost'}
                    </p>
                    {r.message && (
                      <p className="retro-text-sm mt-1" style={{ color: '#888' }}>
                        &quot;{r.message}&quot;
                      </p>
                    )}
                  </div>
                  <span className="pixel-text" style={{ color: '#888' }}>
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {received.length === 0 && (
                <div className="text-center py-12">
                  <div className="mb-3 flex justify-center"><Inbox size={48} style={{ color: '#888' }} /></div>
                  <p className="retro-text" style={{ color: '#888' }}>
                    No interactions received yet. Water someone&apos;s plant to start!
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Gratitude Wall */
          <div className="y2k-window">
            <div className="y2k-titlebar y2k-titlebar-orange">
              <span className="y2k-titlebar-title">Gratitude Wall</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">&square;</span>
                <span className="y2k-ctrl y2k-ctrl-close">X</span>
              </div>
            </div>
            <div className="y2k-window-body">
              <p className="retro-text-sm mb-4" style={{ color: '#555' }}>
                Share what you&apos;re grateful for. Earn 5 growth points per post!
              </p>

              {/* Post Form */}
              <div className="flex gap-2 mb-6">
                <input
                  type="text"
                  value={newGratitude}
                  onChange={e => setNewGratitude(e.target.value)}
                  placeholder="I'm grateful for..."
                  className="y2k-input flex-1"
                  maxLength={300}
                />
                <button
                  onClick={postGratitude}
                  className="y2k-btn y2k-btn-teal"
                  disabled={!newGratitude.trim()}
                >
                  Share
                </button>
              </div>

              {/* Posts */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {gratitudePosts.map(post => (
                  <div
                    key={post._id}
                    className="p-4"
                    style={{
                      background: 'var(--y2k-panel-light)',
                      border: '2px solid var(--y2k-border)',
                      boxShadow: 'var(--y2k-outset)',
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="retro-text-sm" style={{ fontWeight: 700, color: '#000' }}>
                          {post.user?.username}
                        </p>
                        <p className="retro-text mt-1" style={{ color: '#333' }}>
                          {post.content}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleLike(post._id)}
                        className="flex items-center gap-1 px-3 py-1"
                        style={{
                          border: '2px solid #000',
                          background: post.likes?.includes(user?._id) ? 'var(--nb-yellow)' : '#fff',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        <ThumbsUp size={14} />
                        <span className="pixel-text">{post.likes?.length || 0}</span>
                      </button>
                    </div>
                    <p className="pixel-text mt-2" style={{ color: '#999' }}>
                      {new Date(post.createdAt).toLocaleDateString('en', {
                        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                ))}
                {gratitudePosts.length === 0 && (
                  <div className="text-center py-12">
                    <div className="mb-3 flex justify-center"><Sparkles size={48} style={{ color: '#888' }} /></div>
                    <p className="retro-text" style={{ color: '#888' }}>
                      No gratitude posts yet. Be the first to share!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {shopOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)' }}>
          <div className="y2k-window" style={{ width: '90%', maxWidth: '720px' }}>
            <div className="y2k-titlebar y2k-titlebar-pink">
              <span className="y2k-titlebar-title">Bloom Coins Shop</span>
              <div className="y2k-controls">
                <span className="y2k-ctrl">_</span>
                <span className="y2k-ctrl">&square;</span>
                <button className="y2k-ctrl y2k-ctrl-close" onClick={() => setShopOpen(false)} aria-label="Close shop"></button>
              </div>
            </div>
            <div className="y2k-window-body" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {catalog.map(item => {
                  const bucket = item.type === 'skin' ? 'skins' : item.type === 'particle' ? 'particles' : 'pots';
                  const isOwned = owned[bucket]?.includes(item.id);
                  const isEquipped = (item.type === 'skin' && user?.equipped?.skin === item.id)
                    || (item.type === 'particle' && user?.equipped?.particle === item.id)
                    || (item.type === 'pot' && user?.equipped?.pot === item.id);
                  return (
                    <div key={item.id} className="p-3" style={{ border: '2px solid var(--y2k-border)', boxShadow: 'var(--y2k-outset)', background: 'var(--y2k-panel-light)' }}>
                      <p className="pixel-text" style={{ color: '#000' }}>{item.label}</p>
                      <p className="retro-text-sm" style={{ color: '#666' }}>{item.type}</p>
                      <p className="pixel-text" style={{ color: '#000' }}>Price: {item.price} BC</p>
                      <div className="flex gap-2 mt-2">
                        <button
                          className="y2k-btn y2k-btn-sm flex-1"
                          disabled={isOwned || wallet < item.price}
                          onClick={() => purchaseItem(item.id)}
                        >
                          {isOwned ? 'Owned' : 'Buy'}
                        </button>
                        {isOwned && (
                          <button
                            className="y2k-btn y2k-btn-sm flex-1"
                            style={{ background: isEquipped ? 'var(--nb-yellow)' : '#fff', color: '#000' }}
                            onClick={() => equipItem(isEquipped ? 'default' : item.id, item.type)}
                          >
                            {isEquipped ? 'Unequip' : 'Equip'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
