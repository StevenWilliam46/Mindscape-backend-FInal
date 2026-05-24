/**
 * In-memory store for Mindscape.
 * In production, swap this out for a real DB (PostgreSQL, MongoDB, etc.)
 */

/** @type {Map<string, Player>} */
const players = new Map();

/** @type {Map<string, GameSession>} */
const sessions = new Map();

/** @type {Array<LeaderboardEntry>} */
const leaderboard = [];

const MAX_LEADERBOARD_SIZE = 100;

// ── Player ────────────────────────────────────────────────────────────────────

function createPlayer({ id, username }) {
  const player = {
    id,
    username,
    highScore: 0,
    totalGamesPlayed: 0,
    totalTimePlayed: 0, // seconds
    createdAt: new Date().toISOString(),
  };
  players.set(id, player);
  return player;
}

function getPlayer(id) {
  return players.get(id) || null;
}

function updatePlayer(id, updates) {
  const player = players.get(id);
  if (!player) return null;
  Object.assign(player, updates);
  return player;
}

function getAllPlayers() {
  return Array.from(players.values());
}

// ── Session ───────────────────────────────────────────────────────────────────

/**
 * @typedef {Object} GameSession
 * @property {string}  id
 * @property {string}  playerId
 * @property {string}  scenarioId
 * @property {'active'|'completed'|'failed'} status
 * @property {number}  score
 * @property {number}  nervousValue        0-1
 * @property {number}  timeElapsed         seconds
 * @property {number}  heartY              current heart Y position (0-1 normalised)
 * @property {number}  heartVelocityY
 * @property {number}  breatheBoxY         0-1 normalised
 * @property {boolean} heartInBox
 * @property {Array}   events              tap events log
 * @property {string}  startedAt
 * @property {string|null} endedAt
 */

function createSession({ id, playerId, scenarioId }) {
  const session = {
    id,
    playerId,
    scenarioId,
    status: 'active',
    score: 0,
    nervousValue: 0,
    timeElapsed: 0,
    heartY: 0.2,          // starts near top (normalised 0=top, 1=bottom)
    heartVelocityY: 0,
    breatheBoxY: 0.5,
    heartInBox: false,
    events: [],
    startedAt: new Date().toISOString(),
    endedAt: null,
  };
  sessions.set(id, session);
  return session;
}

function getSession(id) {
  return sessions.get(id) || null;
}

function updateSession(id, updates) {
  const session = sessions.get(id);
  if (!session) return null;
  Object.assign(session, updates);
  return session;
}

function getActiveSessions() {
  return Array.from(sessions.values()).filter(s => s.status === 'active');
}

// ── Leaderboard ───────────────────────────────────────────────────────────────

function addLeaderboardEntry({ playerId, username, score, scenarioId, timeElapsed }) {
  leaderboard.push({
    playerId,
    username,
    score,
    scenarioId,
    timeElapsed,
    achievedAt: new Date().toISOString(),
  });

  // Keep sorted descending by score
  leaderboard.sort((a, b) => b.score - a.score);

  // Cap size
  if (leaderboard.length > MAX_LEADERBOARD_SIZE) {
    leaderboard.splice(MAX_LEADERBOARD_SIZE);
  }
}

function getLeaderboard({ limit = 10, scenarioId } = {}) {
  let entries = leaderboard;
  if (scenarioId) {
    entries = entries.filter(e => e.scenarioId === scenarioId);
  }
  return entries.slice(0, limit).map((entry, index) => ({
    rank: index + 1,
    ...entry,
  }));
}

module.exports = {
  players: { create: createPlayer, get: getPlayer, update: updatePlayer, getAll: getAllPlayers },
  sessions: { create: createSession, get: getSession, update: updateSession, getActive: getActiveSessions },
  leaderboard: { add: addLeaderboardEntry, get: getLeaderboard },
};
