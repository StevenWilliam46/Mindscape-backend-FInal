const { v4: uuidv4 } = require('uuid');
const store = require("../models/store");
const db = require("../../database/db");
const { getScenario, getRandomScenarioId } = require('../models/scenarios');
const { tick, validateScore } = require('../models/physics');

//session start be gin a new game for a player 

function startSession(req, res, next) {
  try {
    const { playerId, scenarioId } = req.body;

    if (!playerId) return res.status(400).json({ error: 'playerId is required' });

    const player = db.getPlayerById(playerId);
    if (!player) return res.status(404).json({ error: 'Player not found' });

    const resolvedScenarioId = scenarioId || 'presentation';
    const scenario = getScenario(resolvedScenarioId);
    if (!scenario) return res.status(404).json({ error: `Scenario "${resolvedScenarioId}" not found` });

    const sessionId = uuidv4();
    const session = store.sessions.create({ id: sessionId, playerId, scenarioId: resolvedScenarioId });

    res.status(201).json({
      session: {
        id: session.id,
        scenarioId: session.scenarioId,
        status: session.status,
        startedAt: session.startedAt,
      },
      scenario,
    });
  } catch (err) {
    next(err);
  }
}

//Process a single game tick (server-authoritative mode).

function processTick(req, res, next) {
  try {
    const { sessionId } = req.params;
    const { dt, isTapping } = req.body;

    if (dt === undefined || isTapping === undefined) {
      return res.status(400).json({ error: 'dt and isTapping are required' });
    }
    if (typeof dt !== 'number' || dt <= 0 || dt > 1) {
      return res.status(400).json({ error: 'dt must be a positive number ≤ 1' });
    }

    const session = store.sessions.get(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.status !== 'active') {
      return res.status(409).json({ error: `Session is already ${session.status}` });
    }

    // Run one physics tick
    const updated = tick(session, dt, isTapping, session.scenarioId);
    store.sessions.update(sessionId, updated);

    // If session just finished, record scores
    if (updated.status !== 'active') {
      _finaliseSession(session);
    }

    res.json({
      status: updated.status,
      score: Math.floor(updated.score),
      nervousValue: +updated.nervousValue.toFixed(4),
      heartY: +updated.heartY.toFixed(4),
      heartVelocityY: +updated.heartVelocityY.toFixed(4),
      breatheBoxY: +updated.breatheBoxY.toFixed(4),
      heartInBox: updated.heartInBox,
      timeElapsed: +updated.timeElapsed.toFixed(2),
    });
  } catch (err) {
    next(err);
  }
}

//End a session and submit client-reported score + events for validation.
function endSession(req, res, next) {
  try {
    const { sessionId } = req.params;
    const { score: clientScore, events = [], outcome = 'completed' } = req.body;

    const session = store.sessions.get(sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    if (session.status !== 'active') {
      return res.status(409).json({ error: `Session is already ${session.status}` });
    }

    // Validate score if events were provided
    let scoreValid = true;
    let finalScore = clientScore != null ? Math.floor(clientScore) : Math.floor(session.score);

    if (events.length > 0 && clientScore != null) {
      scoreValid = validateScore(session.scenarioId, events, clientScore);
      if (!scoreValid) {
        // Fall back to server-computed score
        finalScore = Math.floor(session.score);
      }
    }

    store.sessions.update(sessionId, {
      status: outcome,
      score: finalScore,
      endedAt: new Date().toISOString(),
    });

    _finaliseSession({ ...session, status: outcome, score: finalScore });

    res.json({
      sessionId,
      status: outcome,
      score: finalScore,
      scoreValid,
      timeElapsed: +session.timeElapsed.toFixed(2),
    });
  } catch (err) {
    next(err);
  }
}

//Retrieve a session by ID.
function getSession(req, res, next) {
  try {
    const session = store.sessions.get(req.params.sessionId);
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

//Pick a random scenario (optionally excluding a previous one).
function randomScenario(req, res, next) {
  try {
    const { exclude } = req.query;
    const id = getRandomScenarioId(exclude);
    const scenario = getScenario(id);
    res.json({ scenario });
  } catch (err) {
    next(err);
  }
}

//internal helpers

function _finaliseSession(session) {
  const player = db.getPlayerById(session.playerId);
  if (!player) return;

  // Update player stats
  const newHighScore = Math.max(player.highScore, session.score);
  db.updatePlayerStats(session.playerId, {
    highScore: newHighScore,
    totalGamesPlayed: player.totalGamesPlayed + 1,
    totalTimePlayed: player.totalTimePlayed + (session.timeElapsed || 0),
  });

  // Add to leaderboard
  if (session.score > 0) {
    store.leaderboard.add({
      playerId: session.playerId,
      username: player.username,
      score: Math.floor(session.score),
      scenarioId: session.scenarioId,
      timeElapsed: session.timeElapsed || 0,
    });
  }
}

module.exports = { startSession, processTick, endSession, getSession, randomScenario };
