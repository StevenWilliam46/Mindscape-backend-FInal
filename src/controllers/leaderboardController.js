const store = require('../models/store');

//leaderboard
function getLeaderboard(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const { scenarioId } = req.query;
    const entries = store.leaderboard.get({ limit, scenarioId });
    res.json({ leaderboard: entries, total: entries.length });
  } catch (err) {
    next(err);
  }
}

function getPlayerRank(req, res, next) {
  try {
    const { playerId } = req.params;
    const all = store.leaderboard.get({ limit: 100 });
    const index = all.findIndex(e => e.playerId === playerId);
    if (index === -1) return res.json({ rank: null, message: 'Player has no score yet' });
    res.json({ rank: index + 1, entry: all[index] });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLeaderboard, getPlayerRank };
