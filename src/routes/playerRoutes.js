const router = require('express').Router();
const ctrl = require('../controllers/playerController');

router.get('/',     ctrl.listPlayers);
router.get('/:id',  ctrl.getPlayer);

module.exports = router;
