import { useState, useEffect } from 'react';
import { Smile, CloudSun, Heart, Zap, AlertCircle, CloudRain, Flame, Moon, CheckCircle } from 'lucide-react';

const MOODS = [
  { icon: <Smile size={24} />, label: 'Happy', value: 'happy', score: 5, color: 'var(--y2k-orange)' },
  { icon: <CloudSun size={24} />, label: 'Calm', value: 'calm', score: 4, color: 'var(--y2k-teal)' },
  { icon: <Heart size={24} />, label: 'Grateful', value: 'grateful', score: 5, color: 'var(--y2k-pink)' },
  { icon: <Zap size={24} />, label: 'Energetic', value: 'energetic', score: 4, color: 'var(--y2k-orange)' },
  { icon: <AlertCircle size={24} />, label: 'Anxious', value: 'anxious', score: 2, color: '#000' },
  { icon: <CloudRain size={24} />, label: 'Sad', value: 'sad', score: 1, color: 'var(--y2k-blue)' },
  { icon: <Flame size={24} />, label: 'Angry', value: 'angry', score: 1, color: '#000' },
  { icon: <Moon size={24} />, label: 'Tired', value: 'tired', score: 2, color: '#888' },
];

export default function MoodCheckIn({ onSubmit, todayMood }) {
  const [selected, setSelected] = useState(null);
  const [reflection, setReflection] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (todayMood) setSubmitted(true);
  }, [todayMood]);

  const handleSubmit = () => {
    if (!selected) return;
    onSubmit({ mood: selected.value, moodScore: selected.score, reflection });
    setSubmitted(true);
  };

  const checkedMood = todayMood ? MOODS.find(m => m.value === todayMood.mood) : selected;

  if (submitted) {
    return (
      <div className="y2k-window">
        <div className="y2k-titlebar y2k-titlebar-teal">
          <span className="y2k-titlebar-title">Mood Check-In</span>
          <div className="y2k-controls">
            <span className="y2k-ctrl">_</span>
            <span className="y2k-ctrl">□</span>
            <span className="y2k-ctrl y2k-ctrl-close">X</span>
          </div>
        </div>
        <div className="y2k-window-body text-center py-6">
          <div className="mb-3 animate-y2k-pulse flex justify-center">
            {checkedMood?.icon || <CheckCircle size={40} style={{ color: 'var(--y2k-success)' }} />}
          </div>
          <h3 className="pixel-text">Check-in complete!</h3>
          <p className="retro-text mt-2" style={{ color: '#555' }}>
            {todayMood ? `You're feeling ${todayMood.mood} today.` : 'Your mood has been recorded.'} Your plant is growing!
          </p>
          {todayMood?.reflection && (
            <p className="retro-text-sm mt-2" style={{ color: '#888', fontStyle: 'italic' }}>
              &quot;{todayMood.reflection}&quot;
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="y2k-window">
      <div className="y2k-titlebar y2k-titlebar-teal">
        <span className="y2k-titlebar-title">How are you feeling?</span>
        <div className="y2k-controls">
          <span className="y2k-ctrl">_</span>
          <span className="y2k-ctrl">□</span>
          <span className="y2k-ctrl y2k-ctrl-close">X</span>
        </div>
      </div>
      <div className="y2k-window-body">
        <p className="retro-text-sm mb-4" style={{ color: '#555' }}>
          Your daily emotional check-in grows your plant
        </p>

        <div className="grid grid-cols-4 gap-2 mb-4">
          {MOODS.map(mood => (
            <button
              key={mood.value}
              onClick={() => setSelected(mood)}
              className="p-3 text-center transition-all"
              style={{
                background: selected?.value === mood.value ? 'var(--y2k-pink)' : 'var(--y2k-panel-light)',
                border: '3px solid var(--y2k-border)',
                boxShadow: selected?.value === mood.value ? 'var(--y2k-inset)' : 'var(--y2k-outset)',
                color: selected?.value === mood.value ? '#fff' : mood.color,
                transform: selected?.value === mood.value ? 'translate(1px, 1px)' : 'none',
              }}
            >
              <div className="flex justify-center">{mood.icon}</div>
              <div className="pixel-text mt-1" style={{ color: selected?.value === mood.value ? '#fff' : 'var(--y2k-text-dark)' }}>{mood.label}</div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="space-y-3">
            <textarea
              value={reflection}
              onChange={e => setReflection(e.target.value)}
              placeholder="Write a short reflection (optional)..."
              className="y2k-input resize-none h-20"
              maxLength={500}
            />
            <button
              onClick={handleSubmit}
              className="y2k-btn y2k-btn-pink w-full"
            >
              Log Mood & Grow
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
