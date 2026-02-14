import { Heart, Lightbulb, Shield, Users, Smile } from 'lucide-react';

const TIPS = [
  { icon: <Heart size={18} />, text: "Send a message to someone you haven't talked to in a while." },
  { icon: <Lightbulb size={18} />, text: "Take a 5-minute break and stretch your body." },
  { icon: <Shield size={18} />, text: "Set one boundary today that protects your energy." },
  { icon: <Users size={18} />, text: "Express genuine gratitude to someone who helped you." },
  { icon: <Smile size={18} />, text: "Write down 3 things you're grateful for right now." },
  { icon: <Heart size={18} />, text: "Drink a glass of water and take 3 deep breaths." },
  { icon: <Lightbulb size={18} />, text: "Step outside for fresh air, even for just 2 minutes." },
  { icon: <Shield size={18} />, text: "It's okay to say no. Your energy is valuable." },
  { icon: <Users size={18} />, text: "Check in on a friend. Ask how they're really doing." },
  { icon: <Smile size={18} />, text: "Do one small thing today that brings you joy." },
  { icon: <Heart size={18} />, text: "Practice self-compassion — talk to yourself like a friend." },
  { icon: <Lightbulb size={18} />, text: "Limit screen time before bed for better sleep." },
  { icon: <Shield size={18} />, text: "Acknowledge your emotions without judging them." },
  { icon: <Users size={18} />, text: "Share a meal with someone. Connection nourishes the soul." },
  { icon: <Smile size={18} />, text: "Celebrate a small win from today. You earned it." },
];

export default function WellnessTips() {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24)
  );
  // Pick 3 tips based on the day
  const tipIndices = [
    dayOfYear % TIPS.length,
    (dayOfYear + 5) % TIPS.length,
    (dayOfYear + 10) % TIPS.length,
  ];

  return (
    <div className="y2k-window">
      <div className="y2k-titlebar y2k-titlebar-blue">
        <span className="y2k-titlebar-title">Wellness Tips</span>
        <div className="y2k-controls">
          <span className="y2k-ctrl">_</span>
          <span className="y2k-ctrl">&square;</span>
          <span className="y2k-ctrl y2k-ctrl-close">X</span>
        </div>
      </div>
      <div className="y2k-window-body space-y-3">
        {tipIndices.map((idx, i) => {
          const tip = TIPS[idx];
          return (
            <div
              key={i}
              className="flex items-start gap-3 p-3"
              style={{
                background: 'var(--y2k-panel-light)',
                border: '2px solid var(--y2k-border)',
                boxShadow: 'var(--y2k-outset)',
              }}
            >
              <span style={{ color: 'var(--nb-yellow)', flexShrink: 0, marginTop: '2px' }}>{tip.icon}</span>
              <p className="retro-text-sm" style={{ color: '#333' }}>{tip.text}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
