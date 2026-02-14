# BondBloom

A social gamified wellness platform that strengthens human connection, communication, and emotional well-being. Built with the MERN stack.

## Features

### Wellness Tools
- **Mood Check-In** -- Daily mood tracking with reflections, streak counting, and community mood aggregation
- **Daily Tasks** -- Six wellness tasks (breathing, hydration, movement, gratitude, social, mindfulness) worth 5-20 Bloom Coins each
- **Breathing Exercise** -- Guided 4-4-4-2 box breathing with animated visuals
- **Daily Affirmations** -- 30 rotating affirmations selected by day
- **Wellness Tips** -- Curated tips on connection, self-care, boundaries, and mindfulness

### Social & Community
- **Community Garden** -- View other users' plants, water them (5 BC), send energy boosts (8 BC), or write gratitude messages
- **Gratitude Wall** -- Public gratitude posts with likes
- **Mood Chat Rooms** -- Discord-style rooms organized by emotional state (Feeling Down, Stressed Out, Good Vibes, Calm & Chill, General)
- **Direct Messages** -- Private 1-on-1 messaging between users
- **Real-Time Updates** -- All interactions broadcast via WebSockets

### Gamification
- **Virtual Plant** -- Grows through 5 stages (seedling, sprout, sapling, bloom, tree) based on growth points
- **Bloom Coins (BC)** -- In-app currency earned through wellness activities, spent on social interactions and cosmetics
- **Cosmetics Shop** -- Plant skins, pots, and particle effects purchasable with Bloom Coins
- **Streaks** -- Consecutive daily check-in tracking
- **Daily Login Bonus** -- 5 BC awarded on first login each day

### Global Garden (PixiJS)
- **Animated Forest Ecosystem** -- Live PixiJS canvas where each tree represents a community member
- **Tree Shapes by Stage** -- Seedlings, sprouts, saplings, blooming trees, and full trees rendered with distinct shapes
- **Interactive Trees** -- Click any tree to view user stats (stage, growth points, health, streak)
- **Dynamic Weather** -- Sky, rain, fog, sun, and butterflies respond to community mood
- **Equipped Cosmetics** -- Trees display user's equipped skins and pots

### Progress Tracking
- **Mood Trends** -- 7-day mood history with visual charts
- **Task Completion Rate** -- Weekly task statistics
- **Plant Growth Stats** -- Growth points, health, and stage tracking

## Bloom Coins Economy

| Action | Amount |
|---|---|
| Daily Login | +5 BC |
| Mood Check-In | +15 BC |
| Daily Tasks | +5 to +20 BC |
| Send Gratitude | +10 BC |
| Water a Plant | -5 BC |
| Energy Boost | -8 BC |
| Shop Items | -10 to -35 BC |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 4 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Real-Time | Socket.io |
| Animation | PixiJS 8 |
| Auth | JWT (bcryptjs) |
| Icons | Lucide React |
| Design | Neo Brutalist (yellow/black/white) |

## Project Structure

```
my-react-app/
├── server/
│   ├── models/          # Mongoose schemas (User, Mood, Task, ChatMessage, Interaction, GratitudePost)
│   ├── routes/          # Express routes (auth, moods, tasks, social, ecosystem, chat, gratitude, store)
│   ├── middleware/       # JWT auth middleware
│   └── index.js         # Express + Socket.io server
├── src/
│   ├── components/      # MoodCheckIn, TaskList, PlantView, ForestEcosystem, BreathingExercise, etc.
│   ├── context/         # AuthContext, SocketContext
│   ├── pages/           # Dashboard, GardenPage, CommunityPage, ProgressPage, ChatPage, AuthPage
│   ├── App.jsx          # Root component with page routing
│   └── App.css          # Neo Brutalist design system
├── index.html
└── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create `server/.env`:
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```

3. **Start the backend**
   ```bash
   node server/index.js
   ```

4. **Start the frontend**
   ```bash
   npm run dev
   ```

5. Open `http://localhost:5173` in your browser

## Design System

Neo Brutalist aesthetic with:
- **Colors**: Yellow (#FFD166), Black (#000), White (#fff)
- **Borders**: 4px solid black with hard drop shadows (8px 8px 0 #000)
- **Typography**: Bebas Neue for headings, Roboto Mono for body text
- **Windows**: OS-style window chrome with minimize/maximize/close controls

## Team

- **AkmalMohammed-1** -- Team Lead
- **FARHAAN0712** -- Collaborator
- **Karthikeya180** (Karthikeya Kondaveeti) -- Collaborator
- **rahulkarthikeya** -- Collaborator
- **saimanoj33** -- Collaborator
