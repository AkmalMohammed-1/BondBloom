import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const pendingRoomRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [roomCounts, setRoomCounts] = useState({});
  const [currentRoom, setCurrentRoom] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) return;

    const socket = io('http://localhost:5000', { withCredentials: true });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('user_online', user._id);
      const targetRoom = pendingRoomRef.current || currentRoom;
      if (targetRoom) {
        socket.emit('join_room', { room: targetRoom, userId: user?._id, username: user?.username });
        pendingRoomRef.current = null;
      }
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('plant_watered_notification', (data) => {
      setNotifications(prev => [...prev, { id: Date.now(), type: 'water', ...data }]);
    });

    socket.on('gratitude_notification', (data) => {
      setNotifications(prev => [...prev, { id: Date.now(), type: 'gratitude', ...data }]);
    });

    socket.on('new_chat_message', (data) => {
      setChatMessages(prev => {
        if (data.clientId && prev.some(m => m.clientId === data.clientId)) return prev;
        return [...prev, data];
      });
    });

    socket.on('room_counts', (counts) => {
      setRoomCounts(counts);
    });

    return () => socket.disconnect();
  }, [user]);

  const emit = (event, data) => {
    socketRef.current?.emit(event, data);
  };

  const dismissNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const joinRoom = useCallback((room) => {
    if (currentRoom) {
      socketRef.current?.emit('leave_room', { room: currentRoom, userId: user?._id });
    }
    // If not connected yet, queue the join for when connect fires
    if (!connected) {
      pendingRoomRef.current = room;
    }
    socketRef.current?.emit('join_room', { room, userId: user?._id, username: user?.username });
    setCurrentRoom(room);
    setChatMessages([]);
  }, [connected, currentRoom, user]);

  const leaveRoom = useCallback(() => {
    if (currentRoom) {
      socketRef.current?.emit('leave_room', { room: currentRoom, userId: user?._id });
      setCurrentRoom(null);
      setChatMessages([]);
    }
  }, [currentRoom, user]);

  const sendChatMessage = useCallback((room, content) => {
    const clientId = crypto.randomUUID();
    const message = {
      room,
      userId: user?._id,
      username: user?.username,
      content,
      createdAt: new Date().toISOString(),
      clientId,
    };
    // Optimistic add; server echo will be deduped by clientId
    setChatMessages((prev) => [...prev, message]);
    socketRef.current?.emit('chat_message', message);
  }, [user]);

  return (
    <SocketContext.Provider value={{
      emit, notifications, dismissNotification,
      chatMessages, setChatMessages, roomCounts, currentRoom,
      joinRoom, leaveRoom, sendChatMessage
    }}>
      {children}
    </SocketContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => useContext(SocketContext);
