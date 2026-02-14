import { useState, useEffect, useRef } from 'react';
import { Wind, Play, Square } from 'lucide-react';

const PHASES = [
  { name: 'Breathe In', duration: 4000, scale: 1.4 },
  { name: 'Hold', duration: 4000, scale: 1.4 },
  { name: 'Breathe Out', duration: 4000, scale: 1 },
  { name: 'Rest', duration: 2000, scale: 1 },
];

export default function BreathingExercise() {
  const [active, setActive] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef(null);
  const countdownRef = useRef(null);

  useEffect(() => {
    if (!active) return;

    const phase = PHASES[phaseIdx];
    setCountdown(Math.ceil(phase.duration / 1000));

    countdownRef.current = setInterval(() => {
      setCountdown(prev => (prev > 1 ? prev - 1 : prev));
    }, 1000);

    timerRef.current = setTimeout(() => {
      const nextIdx = (phaseIdx + 1) % PHASES.length;
      setPhaseIdx(nextIdx);
      if (nextIdx === 0) setCycles(c => c + 1);
    }, phase.duration);

    return () => {
      clearTimeout(timerRef.current);
      clearInterval(countdownRef.current);
    };
  }, [active, phaseIdx]);

  const start = () => {
    setActive(true);
    setPhaseIdx(0);
    setCycles(0);
  };

  const stop = () => {
    setActive(false);
    setPhaseIdx(0);
    setCycles(0);
    setCountdown(0);
    clearTimeout(timerRef.current);
    clearInterval(countdownRef.current);
  };

  const phase = PHASES[phaseIdx];

  return (
    <div className="y2k-window">
      <div className="y2k-titlebar y2k-titlebar-teal">
        <span className="y2k-titlebar-title">Breathing Exercise</span>
        <div className="y2k-controls">
          <span className="y2k-ctrl">_</span>
          <span className="y2k-ctrl">&square;</span>
          <span className="y2k-ctrl y2k-ctrl-close">X</span>
        </div>
      </div>
      <div className="y2k-window-body text-center">
        <p className="retro-text-sm mb-4" style={{ color: '#555' }}>
          4-4-4-2 box breathing for calm and focus
        </p>

        <div className="flex justify-center mb-4">
          <div
            className="breathing-circle"
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: '4px solid #000',
              background: 'var(--nb-yellow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              transition: 'transform 1s ease-in-out',
              transform: active ? `scale(${phase.scale})` : 'scale(1)',
            }}
          >
            {active ? (
              <>
                <span className="pixel-text" style={{ fontSize: '0.9rem', color: '#000' }}>
                  {phase.name}
                </span>
                <span className="pixel-title" style={{ fontSize: '1.5rem', color: '#000' }}>
                  {countdown}
                </span>
              </>
            ) : (
              <Wind size={32} style={{ color: '#000' }} />
            )}
          </div>
        </div>

        {active && (
          <p className="pixel-text mb-3" style={{ color: '#888' }}>
            Cycle {cycles + 1}
          </p>
        )}

        <button
          onClick={active ? stop : start}
          className={`y2k-btn ${active ? 'y2k-btn-danger' : 'y2k-btn-teal'} y2k-btn-sm`}
        >
          {active ? <><Square size={14} className="inline mr-1" /> Stop</> : <><Play size={14} className="inline mr-1" /> Start Breathing</>}
        </button>
      </div>
    </div>
  );
}
