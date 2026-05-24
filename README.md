# Mindscape Backend

Node.js / Express REST API backend for the **Mindscape** mobile game.

---

## Game Overview

Mindscape is a mobile mindfulness game. The player controls a **Heart** sprite that falls under gravity — they tap the screen to push it upward. A **BreatheBox** oscillates sinusoidally on screen. Keeping the heart inside the box drains the **NervousBar**; letting it escape fills the bar. The goal is to keep calm (nervous value low).

---

## Project Structure

```
mindscape-backend/
├── app.js                         # Express app (middleware + routes)
├── src/
│   ├── index.js                   # Entry point
│   ├── config/env.js              # Environment variables
│   ├── models/
│   │   ├── store.js               # In-memory data store (players, sessions, leaderboard)
│   │   ├── scenarios.js           # Scenario definitions (physics constants per level)
│   │   └── physics.js             # Server-side game physics engine
│   ├── controllers/
│   │   ├── gameController.js      # Session lifecycle + tick processing
│   │   ├── scenarioController.js  # Scenario listing
│   │   ├── leaderboardController.js
│   │   └── playerController.js
│   ├── routes/
│   │   ├── gameRoutes.js
│   │   ├── scenarioRoutes.js
│   │   ├── leaderboardRoutes.js
│   │   └── playerRoutes.js
│   └── middleware/errorHandler.js
```

---

## Getting Started

```bash
npm install
npm start          # production
npm run dev        # development (auto-restart on file change, Node 18+)
```

Server runs on **port 3000** by default. Set `PORT` env variable to override.

---

## API Reference

### Health

| Method | Path      | Description       |
|--------|-----------|-------------------|
| GET    | `/health` | Server heartbeat  |

---

### Players  `/api/players`

| Method | Path             | Body / Query              | Description               |
|--------|------------------|---------------------------|---------------------------|
| POST   | `/api/players`   | `{ username: string }`    | Register a new player     |
| GET    | `/api/players`   | —                         | List all players (debug)  |
| GET    | `/api/players/:id` | —                       | Get player by ID          |

**Register example:**
```json
POST /api/players
{ "username": "Rohan" }

→ 201
{ "player": { "id": "uuid", "username": "Rohan", "highScore": 0, "totalGamesPlayed": 0, ... } }
```

---

### Scenarios  `/api/scenarios`

| Method | Path                    | Description                     |
|--------|-------------------------|---------------------------------|
| GET    | `/api/scenarios`        | List all scenarios              |
| GET    | `/api/scenarios/:id`    | Get a specific scenario config  |

Available IDs: `presentation`, `sad`, `angry`

---

### Game Sessions  `/api/game`

#### Start a session
```
POST /api/game/session/start
{ "playerId": "uuid", "scenarioId": "presentation" }

→ 201 { session: {...}, scenario: {...} }
```

#### Process a physics tick (server-authoritative mode)
```
POST /api/game/session/:sessionId/tick
{ "dt": 0.016, "isTapping": true }

→ 200 {
  status, score, nervousValue,
  heartY, heartVelocityY, breatheBoxY, heartInBox, timeElapsed
}
```

#### End a session
```
POST /api/game/session/:sessionId/end
{
  "score": 1240,
  "outcome": "completed",          // "completed" | "failed"
  "events": [                       // optional — for server score validation
    { "dt": 0.016, "isTapping": false },
    ...
  ]
}

→ 200 { sessionId, status, score, scoreValid, timeElapsed }
```

#### Get session state
```
GET /api/game/session/:sessionId
→ { session: {...} }
```

#### Get a random scenario
```
GET /api/game/random-scenario?exclude=presentation
→ { scenario: {...} }
```

---

### Leaderboard  `/api/leaderboard`

| Method | Path                              | Query params              | Description              |
|--------|-----------------------------------|---------------------------|--------------------------|
| GET    | `/api/leaderboard`                | `limit`, `scenarioId`     | Top scores               |
| GET    | `/api/leaderboard/player/:id`     | —                         | A player's rank          |

---

## Game Integration Guide (Flutter Client)

### Typical flow

1. `POST /api/players` → save `playerId` locally
2. `POST /api/game/session/start` → get `sessionId` + scenario physics config
3. Each frame: `POST /api/game/session/:id/tick` with `dt` + tap state
   - Use the response to render positions (server-authoritative)
   - **OR** run physics client-side and only call `/end` at game over
4. On win/lose: `POST /api/game/session/:id/end`
5. Poll `GET /api/leaderboard` for the high score table

### Client-side vs server-authoritative physics

- **Server-authoritative**: Send every frame tick to the backend. The response carries the canonical positions. More cheat-resistant, higher latency.
- **Client-side**: Run physics locally (mirror the constants from the scenario config). Submit events array on session end for server validation.

---

## Physics Constants (Presentation Scenario)

| Constant           | Value     | Source (Flutter)              |
|--------------------|-----------|-------------------------------|
| Heart gravity      | 200 px/s² | `Heart.gravity`               |
| Push power (tap)   | 400 px/s² | `Heart.pushPower`             |
| Max velocity down  | 250 px/s  | `clampDouble(..., -300, 250)` |
| Max velocity up    | −300 px/s | `clampDouble(..., -300, 250)` |
| Box amplitude      | 0.3 × H   | `0.3 * sin(...) + 0.5`        |
| Fill rate          | 0.25 /s   | `nervousValue + 0.25 * dt`    |
| Drain rate         | 0.50 /s   | `nervousValue - 0.5 * dt`     |

---

## Production Notes

- The in-memory store resets on restart. Swap `src/models/store.js` for a real database (PostgreSQL / MongoDB / Redis) for persistence.
- Add JWT authentication middleware on sensitive routes.
- Use `pm2` or a Docker container for deployment.
