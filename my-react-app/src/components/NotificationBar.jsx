import { useSocket } from '../context/SocketContext';
import { Droplets, Heart, Mail, X } from 'lucide-react';

export default function NotificationBar() {
  const { notifications, dismissNotification } = useSocket();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="nb-toast-container">
      {notifications.map(n => (
        <div key={n.id} className="nb-toast">
          <div className="nb-toast-icon">
            {n.type === 'water' ? <Droplets size={22} /> : n.type === 'gratitude' ? <Heart size={22} /> : <Mail size={22} />}
          </div>
          <div className="nb-toast-content">
            <div className="nb-toast-title">
              {n.type === 'water' ? 'Plant Watered' : n.type === 'gratitude' ? 'Gratitude' : 'Message'}
            </div>
            <div className="nb-toast-message">
              {n.from} {n.type === 'water' ? 'watered your plant!' : 'sent you a note'}
              {n.message && <span> — {n.message}</span>}
            </div>
          </div>
          <button
            onClick={() => dismissNotification(n.id)}
            className="nb-toast-close"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
