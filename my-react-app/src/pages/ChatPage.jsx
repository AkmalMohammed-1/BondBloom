import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Home, Globe, Users, BarChart3, MessageCircle, CloudRain, AlertCircle, Flame, Smile, Moon, Hash, Send } from 'lucide-react';
import NotificationBar from '../components/NotificationBar';

const API = 'http://localhost:5000/api';

const ROOMS = [
  { id: 'feeling-down', name: 'Feeling Down', description: 'For when you\'re sad or lonely', icon: <CloudRain size={18} /> },
  { id: 'stressed-out', name: 'Stressed Out', description: 'For anxious or overwhelmed moments', icon: <AlertCircle size={18} /> },
  { id: 'letting-off-steam', name: 'Letting Off Steam', description: 'Vent and release frustration', icon: <Flame size={18} /> },
  { id: 'good-vibes', name: 'Good Vibes', description: 'Share happiness and gratitude', icon: <Smile size={18} /> },
  { id: 'calm-chill', name: 'Calm & Chill', description: 'Relaxed conversation', icon: <Moon size={18} /> },
  { id: 'general', name: 'General', description: 'Open to everyone', icon: <Hash size={18} /> },
];

const isDmRoom = (room) => room?.startsWith('dm-');

const navItems = [
  { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
  { id: 'garden', label: 'Garden', icon: <Globe size={16} /> },
  { id: 'community', label: 'Community', icon: <Users size={16} /> },
  { id: 'progress', label: 'Progress', icon: <BarChart3 size={16} /> },
  { id: 'chat', label: 'Chat', icon: <MessageCircle size={16} /> }
];

export default function ChatPage({ onNavigate }) {
  const { user, token } = useAuth();
  const { chatMessages, setChatMessages, roomCounts, joinRoom, leaveRoom, sendChatMessage } = useSocket();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [dmLabel, setDmLabel] = useState('');
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  useEffect(() => {
    if (!selectedRoom) {
      handleSelectRoom('general');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => leaveRoom();
  }, [leaveRoom]);

  const fetchMessages = useCallback(async (roomId) => {
    const res = await fetch(`${API}/chat/${roomId}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      console.error('Failed to load messages', res.status);
      return;
    }
    const msgs = await res.json();
    setChatMessages(msgs.map(m => ({
      room: m.room,
      userId: m.user._id,
      username: m.user.username,
      content: m.content,
      createdAt: m.createdAt
    })));
  }, [token, setChatMessages]);

  const handleSelectRoom = (roomId) => {
    setSelectedRoom(roomId);
    if (!isDmRoom(roomId)) setDmLabel('');
    joinRoom(roomId);
    fetchMessages(roomId);
  };

  useEffect(() => {
    const raw = localStorage.getItem('bb_dm_target');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (parsed.room) {
        setSelectedRoom(parsed.room);
        setDmLabel(parsed.username || 'Direct Message');
        joinRoom(parsed.room);
        fetchMessages(parsed.room);
      }
    } catch (e) {
      console.error('Failed to parse dm target', e);
    } finally {
      localStorage.removeItem('bb_dm_target');
    }
  }, [fetchMessages, joinRoom]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedRoom) return;
    sendChatMessage(selectedRoom, message.trim());
    setMessage('');
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
  };

  const activeRoom = ROOMS.find(r => r.id === selectedRoom) || (isDmRoom(selectedRoom) ? {
    id: selectedRoom,
    name: dmLabel || 'Direct Message',
    description: 'Private conversation'
  } : null);

  return (
    <div className="min-h-screen">
      <NotificationBar />

      {/* Header */}
      <header className="y2k-header sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle size={24} style={{ color: 'var(--y2k-teal)' }} />
            <h1 className="pixel-title" style={{ color: 'var(--nb-yellow)' }}>Chat Rooms</h1>
          </div>
          <nav className="flex gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`y2k-nav-btn ${item.id === 'chat' ? 'y2k-nav-btn-active' : ''}`}
              >
                <span className="mr-1">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="nb-chat-container">
          {/* Room Sidebar */}
          <div className="nb-room-list">
            <div className="p-3" style={{ borderBottom: '3px solid var(--nb-border)' }}>
              <p className="retro-text-sm" style={{ fontWeight: 700, color: 'var(--nb-dark)' }}>ROOMS</p>
            </div>
            {ROOMS.map(room => (
              <button
                key={room.id}
                onClick={() => handleSelectRoom(room.id)}
                className={`nb-room-item ${selectedRoom === room.id ? 'nb-room-item-active' : ''}`}
              >
                <span className="flex items-center gap-2 flex-1 min-w-0">
                  {room.icon}
                  <span className="hidden sm:inline truncate">{room.name}</span>
                </span>
                {roomCounts[room.id] > 0 && (
                  <span className="nb-room-count">{roomCounts[room.id]}</span>
                )}
              </button>
            ))}
          </div>

          {/* Chat Main */}
          <div className="nb-chat-main">
            {selectedRoom ? (
              <>
                {/* Chat Header */}
                <div className="nb-chat-header">
                  <span className="flex items-center gap-2">
                    {activeRoom?.icon}
                    <strong>{activeRoom?.name}</strong>
                  </span>
                  <span className="retro-text-sm" style={{ color: '#666' }}>{activeRoom?.description}</span>
                </div>

                {/* Messages */}
                <div className="nb-chat-messages">
                  {chatMessages.length === 0 && (
                    <div className="text-center py-12">
                      <MessageCircle size={40} style={{ color: '#ccc', margin: '0 auto 12px' }} />
                      <p className="retro-text" style={{ color: '#999' }}>No messages yet. Start the conversation!</p>
                    </div>
                  )}
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`nb-chat-msg ${msg.userId === user?._id ? 'nb-chat-msg-own' : ''}`}
                    >
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="retro-text-sm" style={{ fontWeight: 700, color: '#000' }}>
                          {msg.username}
                        </span>
                        <span className="retro-text-sm" style={{ color: '#999', fontSize: '0.75rem' }}>
                          {formatTime(msg.createdAt)}
                        </span>
                      </div>
                      <p className="retro-text-sm" style={{ color: '#333', wordBreak: 'break-word' }}>{msg.content}</p>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="nb-chat-input-bar">
                  <input
                    type="text"
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder={`Message #${activeRoom?.name || ''}...`}
                    className="y2k-input flex-1"
                    style={{ fontSize: '1rem', padding: '10px 14px' }}
                    maxLength={500}
                  />
                  <button
                    type="submit"
                    className="y2k-btn y2k-btn-teal"
                    disabled={!message.trim()}
                    style={{ padding: '10px 20px' }}
                  >
                    <Send size={18} />
                  </button>
                </form>
              </>
            ) : (
              /* No room selected */
              <div className="flex items-center justify-center h-full">
                <div className="text-center p-8">
                  <MessageCircle size={56} style={{ color: '#ccc', margin: '0 auto 16px' }} />
                  <h2 className="pixel-title" style={{ color: 'var(--nb-dark)', marginBottom: '8px' }}>Welcome to Chat</h2>
                  <p className="retro-text" style={{ color: '#888', maxWidth: '300px' }}>
                    Select a room to join and chat with others who share your mood.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
