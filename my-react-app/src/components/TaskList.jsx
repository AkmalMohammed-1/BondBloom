import { Wind, Droplets, Footprints, Heart, Mail, Brain, Sparkles } from 'lucide-react';

const ICONS = {
  breathing: <Wind size={20} style={{ color: 'var(--y2k-teal)' }} />,
  hydration: <Droplets size={20} style={{ color: 'var(--y2k-blue)' }} />,
  movement: <Footprints size={20} style={{ color: 'var(--y2k-orange)' }} />,
  gratitude: <Heart size={20} style={{ color: 'var(--y2k-pink)' }} />,
  social: <Mail size={20} style={{ color: 'var(--y2k-pink)' }} />,
  mindfulness: <Brain size={20} style={{ color: 'var(--y2k-teal)' }} />,
};

const DEFAULT_ICON = <Sparkles size={20} style={{ color: 'var(--y2k-orange)' }} />;

export default function TaskList({ tasks, onComplete, completedCount }) {
  const total = tasks.length || 1;
  const pct = Math.round((completedCount / total) * 100);

  return (
    <div className="y2k-window">
      <div className="y2k-titlebar y2k-titlebar-orange">
        <span className="y2k-titlebar-title">Daily Wellness Tasks</span>
        <div className="y2k-controls">
          <span className="y2k-ctrl">_</span>
          <span className="y2k-ctrl">□</span>
          <span className="y2k-ctrl y2k-ctrl-close">X</span>
        </div>
      </div>
      <div className="y2k-window-body">
        <div className="flex items-center justify-between mb-2">
          <p className="retro-text-sm" style={{ color: '#555' }}>Complete tasks to grow your plant</p>
          <span className="pixel-text" style={{ color: 'var(--y2k-pink)', fontSize: '0.875rem' }}>
            {completedCount}/{tasks.length}
          </span>
        </div>

        <div className="y2k-progress mb-5">
          <div className="y2k-progress-fill y2k-progress-fill-orange" style={{ width: `${pct}%` }} />
        </div>

        <div className="space-y-2">
          {tasks.map(task => (
            <div
              key={task._id}
              className="flex items-center justify-between p-3"
              style={{
                background: task.completed ? 'rgba(255, 209, 102, 0.2)' : 'var(--y2k-panel-light)',
                border: `2px solid ${task.completed ? 'var(--y2k-success)' : 'var(--y2k-border)'}`,
                boxShadow: task.completed ? 'none' : 'var(--y2k-outset)',
              }}
            >
              <div className="flex items-center gap-3">
                <span>{ICONS[task.category] || DEFAULT_ICON}</span>
                <div>
                  <p className="retro-text-sm" style={{
                    color: task.completed ? 'var(--y2k-success)' : 'var(--y2k-text-dark)',
                    textDecoration: task.completed ? 'line-through' : 'none'
                  }}>
                    {task.title}
                  </p>
                  <p className="pixel-text" style={{ color: '#888' }}>
                    +{task.points} growth points
                  </p>
                </div>
              </div>
              {!task.completed ? (
                <button
                  onClick={() => onComplete(task._id)}
                  className="y2k-btn y2k-btn-pink y2k-btn-sm"
                >
                  Do It
                </button>
              ) : (
                <span className="pixel-text" style={{ color: 'var(--y2k-success)' }}>[ DONE ]</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
