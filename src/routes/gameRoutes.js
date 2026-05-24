const router = require('express').Router();
const ctrl = require('../controllers/gameController');

router.post('/session/start',             ctrl.startSession);
router.post('/session/:sessionId/tick',   ctrl.processTick);
router.post('/session/:sessionId/end',    ctrl.endSession);
router.get('/session/:sessionId',         ctrl.getSession);
router.get('/random-scenario',            ctrl.randomScenario);

module.exports = router;
