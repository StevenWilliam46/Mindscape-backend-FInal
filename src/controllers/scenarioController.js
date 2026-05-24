const { getScenario, getAllScenarios } = require('../models/scenarios');

function listScenarios(req, res, next) {
  try {
    res.json({ scenarios: getAllScenarios() });
  } catch (err) {
    next(err);
  }
}

function getScenarioById(req, res, next) {
  try {
    const scenario = getScenario(req.params.id);
    if (!scenario) return res.status(404).json({ error: `Scenario "${req.params.id}" not found` });
    res.json({ scenario });
  } catch (err) {
    next(err);
  }
}

module.exports = { listScenarios, getScenarioById };
