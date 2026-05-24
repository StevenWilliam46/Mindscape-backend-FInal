const db = require('../../database/db');

function safePlayer(p) {
  if (!p) return null;
  const { passwordHash, ...rest } = p;
  return rest;
}

/** GET /api/players/:id */
function getPlayer(req, res, next) {
  try {
    const player = db.getPlayerById(req.params.id);
    if (!player) return res.status(404).json({ error: 'Player not found' });
    res.json({ player: safePlayer(player) });
  } catch (err) {
    next(err);
  }
}

/** GET /api/players — list all players (admin/debug) */
function listPlayers(req, res, next) {
  try {
    res.json({ players: db.getAllPlayers().map(safePlayer) });
  } catch (err) {
    next(err);
  }
}

module.exports = { getPlayer, listPlayers };
