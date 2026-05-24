const router = require('express').Router();
const ctrl = require('../controllers/leaderboardController');

router.get('/',                   ctrl.getLeaderboard);
router.get('/player/:playerId',   ctrl.getPlayerRank);

module.exports = router;
