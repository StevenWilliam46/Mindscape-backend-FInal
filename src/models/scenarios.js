/**
 * Scenario definitions for Mindscape.
 *
 * These mirror the Flutter Flame game mechanics:
 *   - Heart: falls under gravity, pushed up by player taps
 *   - BreatheBox: oscillates vertically (sine wave)
 *   - NervousBar: fills when heart is inside box, drains when outside
 *
 * Each scenario object carries the physics constants and win/fail thresholds
 * so the Flutter client can optionally use server-authoritative values.
 */

const scenarios = {
  presentation: {
    id: 'presentation',
    name: 'Presentation',
    description: 'Keep your calm while presenting. Hold the heart inside the breathing box!',
    difficulty: 'normal',

    // Heart physics (matches Heart.dart)
    heart: {
      gravity: 200.0,      // pixels/s²
      pushPower: 400,       // pixels/s² applied while screen is tapped
      maxVelocityDown: 250, // pixels/s
      maxVelocityUp: -300,  // pixels/s
      width: 70,
      height: 50,
    },

    // BreatheBox oscillation (matches BreatheBox.dart)
    breatheBox: {
      width: 275,
      height: 100,
      amplitudeNorm: 0.3,   // fraction of screen height
      offsetNorm: 0.5,      // centre of oscillation (normalised)
      speed: 100,           // dt multiplier (dtPassed += dt * speed)
      phaseDiv: 90,         // sin(dtPassed / phaseDiv)
    },

    // Nervous bar (matches BreatheBox.dart update logic)
    nervousBar: {
      fillRate: 0.25,       // per second when heart IS inside box
      drainRate: 0.50,      // per second when heart is OUTSIDE box
      winThreshold: 0.0,    // nervous value must reach this or below to win
      failThreshold: 1.0,   // nervous value must stay below this
    },

    // Scoring
    scoring: {
      basePointsPerSecond: 10,       // awarded each second heart is in box
      penaltyPerSecond: 5,           // deducted each second heart is out of box
      completionBonus: 500,
      timeLimit: 60,                  // seconds; null = no time limit
    },
  },

  // ── Placeholder scenarios (commented out in Flutter source) ──────────────

  sad: {
    id: 'sad',
    name: 'Sad Day',
    description: 'Find the calm through the sadness.',
    difficulty: 'easy',
    heart: {
      gravity: 150.0,
      pushPower: 350,
      maxVelocityDown: 200,
      maxVelocityUp: -250,
      width: 70,
      height: 50,
    },
    breatheBox: {
      width: 300,
      height: 120,
      amplitudeNorm: 0.25,
      offsetNorm: 0.5,
      speed: 80,
      phaseDiv: 100,
    },
    nervousBar: {
      fillRate: 0.20,
      drainRate: 0.40,
      winThreshold: 0.0,
      failThreshold: 1.0,
    },
    scoring: {
      basePointsPerSecond: 10,
      penaltyPerSecond: 3,
      completionBonus: 400,
      timeLimit: 60,
    },
  },

  angry: {
    id: 'angry',
    name: 'Angry Storm',
    description: 'Control your rage — stay grounded.',
    difficulty: 'hard',
    heart: {
      gravity: 280.0,
      pushPower: 500,
      maxVelocityDown: 300,
      maxVelocityUp: -350,
      width: 70,
      height: 50,
    },
    breatheBox: {
      width: 220,
      height: 80,
      amplitudeNorm: 0.35,
      offsetNorm: 0.5,
      speed: 130,
      phaseDiv: 70,
    },
    nervousBar: {
      fillRate: 0.15,
      drainRate: 0.60,
      winThreshold: 0.0,
      failThreshold: 1.0,
    },
    scoring: {
      basePointsPerSecond: 15,
      penaltyPerSecond: 8,
      completionBonus: 700,
      timeLimit: 45,
    },
  },
};

const SCENARIO_IDS = Object.keys(scenarios);

function getScenario(id) {
  return scenarios[id] || null;
}

function getAllScenarios() {
  return Object.values(scenarios);
}

function getRandomScenarioId(excludeId) {
  const ids = SCENARIO_IDS.filter(id => id !== excludeId);
  return ids[Math.floor(Math.random() * ids.length)];
}

module.exports = { scenarios, getScenario, getAllScenarios, getRandomScenarioId, SCENARIO_IDS };
