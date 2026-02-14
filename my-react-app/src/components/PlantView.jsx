import { Sprout, Leaf, TreePine, Flower2, TreeDeciduous, Sparkles } from 'lucide-react';

const STAGES = {
  seedling: { icon: <Sprout size={64} style={{ color: 'var(--y2k-teal)' }} />, label: 'Seedling', next: 50 },
  sprout: { icon: <Leaf size={64} style={{ color: 'var(--y2k-teal)' }} />, label: 'Sprout', next: 150 },
  sapling: { icon: <TreePine size={64} style={{ color: 'var(--y2k-teal-dark)' }} />, label: 'Sapling', next: 300 },
  bloom: { icon: <Flower2 size={64} style={{ color: 'var(--y2k-pink)' }} />, label: 'Bloom', next: 500 },
  tree: { icon: <TreeDeciduous size={64} style={{ color: 'var(--y2k-success)' }} />, label: 'Tree', next: null },
};

export default function PlantView({ plant, username }) {
  if (!plant) return null;

  const stage = STAGES[plant.type] || STAGES.seedling;
  const progressToNext = stage.next
    ? Math.min(100, Math.round((plant.growthPoints / stage.next) * 100))
    : 100;

  return (
    <div className="y2k-window">
      <div className="y2k-titlebar y2k-titlebar-blue">
        <span className="y2k-titlebar-title">Your Plant</span>
        <div className="y2k-controls">
          <span className="y2k-ctrl">_</span>
          <span className="y2k-ctrl">□</span>
          <span className="y2k-ctrl y2k-ctrl-close">X</span>
        </div>
      </div>
      <div className="y2k-window-body">
        {/* Plant Display */}
        <div className="text-center py-6">
          <div className="relative inline-block">
            <div className="animate-y2k-pulse">{stage.icon}</div>
            {plant.health > 80 && (
              <div className="absolute -top-2 -right-2 animate-y2k-float"><Sparkles size={16} style={{ color: 'var(--y2k-orange)' }} /></div>
            )}
          </div>
          <p className="pixel-text mt-3" style={{ color: 'var(--y2k-pink)', fontSize: '0.875rem' }}>{stage.label}</p>
          <p className="retro-text-sm" style={{ color: '#888' }}>{username}&apos;s garden</p>
        </div>

        {/* Stats */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between pixel-text mb-1" style={{ color: '#555' }}>
              <span>Health</span>
              <span>{plant.health}%</span>
            </div>
            <div className="y2k-progress">
              <div
                className={`y2k-progress-fill ${
                  plant.health > 60 ? 'y2k-progress-fill-green' : plant.health > 30 ? 'y2k-progress-fill-orange' : ''
                }`}
                style={{ width: `${plant.health}%` }}
              />
            </div>
          </div>

          {stage.next && (
            <div>
              <div className="flex justify-between pixel-text mb-1" style={{ color: '#555' }}>
                <span>Next stage</span>
                <span>{plant.growthPoints}/{stage.next} pts</span>
              </div>
              <div className="y2k-progress">
                <div
                  className="y2k-progress-fill y2k-progress-fill-teal"
                  style={{ width: `${progressToNext}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-4">
            <div className="y2k-stat">
              <div className="y2k-stat-value">{plant.growthPoints}</div>
              <div className="y2k-stat-label">Growth Pts</div>
            </div>
            <div className="y2k-stat">
              <div className="y2k-stat-value" style={{ color: 'var(--y2k-teal)' }}>{plant.wateredByOthers}</div>
              <div className="y2k-stat-label">Watered</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
