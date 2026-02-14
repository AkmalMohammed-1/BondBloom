import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { Sprout } from 'lucide-react';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import GardenPage from './pages/GardenPage';
import CommunityPage from './pages/CommunityPage';
import ProgressPage from './pages/ProgressPage';
import ChatPage from './pages/ChatPage';
import './App.css';

function AppContent() {
  const { user, loading, logout } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="y2k-window" style={{ width: '300px' }}>
          <div className="y2k-titlebar y2k-titlebar-pink">
            <span className="y2k-titlebar-title">BondBloom</span>
            <div className="y2k-controls">
              <span className="y2k-ctrl">_</span>
              <span className="y2k-ctrl">□</span>
              <span className="y2k-ctrl y2k-ctrl-close">X</span>
            </div>
          </div>
          <div className="y2k-window-body text-center py-6">
            <div className="mb-4 animate-y2k-pulse flex justify-center"><Sprout size={48} style={{ color: 'var(--y2k-teal)' }} /></div>
            <p className="pixel-text mb-3">Loading...</p>
            <div className="y2k-progress mx-auto" style={{ width: '200px' }}>
              <div className="y2k-progress-fill" style={{ width: '60%' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const navigate = (p) => setPage(p);

  return (
    <SocketProvider>
      <button
        onClick={logout}
        className="y2k-btn y2k-btn-danger y2k-btn-sm fixed bottom-4 left-4 z-50"
      >
        Sign Out
      </button>

      {page === 'dashboard' && <Dashboard onNavigate={navigate} />}
      {page === 'garden' && <GardenPage onNavigate={navigate} />}
      {page === 'community' && <CommunityPage onNavigate={navigate} />}
      {page === 'progress' && <ProgressPage onNavigate={navigate} />}
      {page === 'chat' && <ChatPage onNavigate={navigate} />}
    </SocketProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
