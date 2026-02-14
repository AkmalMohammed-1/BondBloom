import { Sparkles } from 'lucide-react';

const AFFIRMATIONS = [
  "You are worthy of love and connection.",
  "Your feelings are valid and important.",
  "Every small step forward is progress.",
  "You are stronger than you think.",
  "It's okay to ask for help when you need it.",
  "You deserve moments of peace and rest.",
  "Your presence matters to those around you.",
  "Growth happens one day at a time.",
  "You are doing better than you realize.",
  "Kindness starts with being kind to yourself.",
  "Your journey is unique and valuable.",
  "You have the power to create positive change.",
  "Today is a new opportunity to grow.",
  "You are enough, exactly as you are.",
  "Connection with others makes us all stronger.",
  "Your vulnerability is a sign of courage.",
  "Small acts of kindness ripple outward.",
  "You are capable of overcoming challenges.",
  "Rest is not a reward — it's a need.",
  "Your emotional health matters deeply.",
  "Every breath is a chance to begin again.",
  "You bring something special to this world.",
  "It's okay to take things one moment at a time.",
  "Healing is not linear, and that's okay.",
  "You are allowed to set boundaries.",
  "Your story is still being written.",
  "Gratitude opens the door to joy.",
  "You are not alone in what you feel.",
  "Progress, not perfection, is the goal.",
  "You matter more than you know.",
];

export default function DailyAffirmation() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  const affirmation = AFFIRMATIONS[dayOfYear % AFFIRMATIONS.length];

  return (
    <div className="y2k-window">
      <div className="y2k-titlebar y2k-titlebar-orange">
        <span className="y2k-titlebar-title">Daily Affirmation</span>
        <div className="y2k-controls">
          <span className="y2k-ctrl">_</span>
          <span className="y2k-ctrl">&square;</span>
          <span className="y2k-ctrl y2k-ctrl-close">X</span>
        </div>
      </div>
      <div className="y2k-window-body text-center py-4">
        <div className="mb-3 flex justify-center">
          <Sparkles size={28} style={{ color: 'var(--nb-yellow)' }} />
        </div>
        <p className="retro-text" style={{ color: '#000', fontStyle: 'italic', lineHeight: '1.8' }}>
          &ldquo;{affirmation}&rdquo;
        </p>
        <p className="pixel-text mt-3" style={{ color: '#888' }}>
          Reflect on this today
        </p>
      </div>
    </div>
  );
}
