import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Home, Globe, Users, BarChart3, MessageCircle, Sprout, Flame, Coins } from 'lucide-react';
import MoodCheckIn from '../components/MoodCheckIn';
import TaskList from '../components/TaskList';
import PlantView from '../components/PlantView';
import BreathingExercise from '../components/BreathingExercise';
import DailyAffirmation from '../components/DailyAffirmation';
import WellnessTips from '../components/WellnessTips';
import NotificationBar from '../components/NotificationBar';

const API = 'http://localhost:5000/api';

export default function Dashboard({ onNavigate }) {
  const { user, token, refreshUser } = useAuth();
  const { emit } = useSocket();
  const [todayMood, setTodayMood] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [streak, setStreak] = useState(user?.streak || 0);

  const fetchTasks = useCallback(async () => {
    const res = await fetch(`${API}/tasks/daily`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setTasks(await res.json());
  }, [token]);

  const fetchTodayMood = useCallback(async () => {
    const res = await fetch(`${API}/moods/today`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      if (data.checkedIn) setTodayMood(data.mood);
    }
  }, [token]);

  useEffect(() => {
    // Fetch initial data from external API
    void fetchTasks(); // eslint-disable-line react-hooks/set-state-in-effect
    void fetchTodayMood();
  }, [fetchTasks, fetchTodayMood]);

  const handleMoodSubmit = async (moodData) => {
    const res = await fetch(`${API}/moods`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(moodData)
    });
    if (res.ok) {
      const data = await res.json();
      setTodayMood(data.mood);
      setStreak(data.streak);
      emit('mood_update', { userId: user._id, mood: moodData.mood, score: moodData.moodScore });
      refreshUser();
    }
  };

  const handleTaskComplete = async (taskId) => {
    const res = await fetch(`${API}/tasks/${taskId}/complete`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setTasks(prev => prev.map(t => t._id === taskId ? data.task : t));
      emit('task_completed', { userId: user._id, username: user.username });
      refreshUser();
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
    { id: 'garden', label: 'Garden', icon: <Globe size={16} /> },
    { id: 'community', label: 'Community', icon: <Users size={16} /> },
    { id: 'progress', label: 'Progress', icon: <BarChart3 size={16} /> },
    { id: 'chat', label: 'Chat', icon: <MessageCircle size={16} /> }
  ];

  return (
    <div className="min-h-screen">
      <NotificationBar />

      {/* Header */}
      <header className="y2k-header sticky top-0 z-40">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sprout size={24} style={{ color: 'var(--y2k-teal)' }} />
            <h1 className="pixel-title" style={{ color: 'var(--nb-yellow)' }}>BondBloom</h1>
          </div>
          <nav className="flex gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`y2k-nav-btn ${item.id === 'dashboard' ? 'y2k-nav-btn-active' : ''}`}
              >
                <span className="mr-1">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="px-4 py-6">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="pixel-title" style={{ color: '#000' }}>
            Welcome, {user?.username}
          </h2>
          <p className="retro-text mt-2" style={{ color: '#666' }}>
            {streak > 0 ? <><Flame size={16} className="inline" style={{ color: 'var(--y2k-orange)' }} /> {streak}-day streak! Keep growing!</> : '> Start your wellness journey today_'}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Coins size={18} style={{ color: '#000' }} />
            <span className="pixel-text" style={{ fontSize: '0.95rem', color: '#000' }}>
              {user?.points || 0} Bloom Coins
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <MoodCheckIn onSubmit={handleMoodSubmit} todayMood={todayMood} />
            <TaskList
              tasks={tasks}
              onComplete={handleTaskComplete}
              completedCount={completedCount}
            />
          </div>
          <div className="space-y-6">
            <PlantView plant={user?.plant} username={user?.username} />
            <DailyAffirmation />
            <BreathingExercise />
            <WellnessTips />
          </div>
        </div>
      </main>
    </div>
  );
}
