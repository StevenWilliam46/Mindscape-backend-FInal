const router = require('express').Router();
const ctrl = require('../controllers/scenarioController');

router.get('/',    ctrl.listScenarios);
router.get('/:id', ctrl.getScenarioById);
router.post('/',   ctrl.createScenario);
router.put('/:id', ctrl.updateScenario);
router.delete('/:id', ctrl.deleteScenario);




module.exports = router;
