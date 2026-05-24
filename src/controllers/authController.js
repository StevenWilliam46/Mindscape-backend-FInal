const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');
const db = require('../../database/db');

const SALT_ROUNDS = 10;

function safePlayer(p) {
  const { passwordHash, ...rest } = p;
  return rest;
}

async function register(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || typeof username !== 'string') {
      return res.status(400).json({ error: 'username (string) is required' });
    }
    if (!password || typeof password !== 'string') {
      return res.status(400).json({ error: 'password (string) is required' });
    }
    if (username.trim().length < 2 || username.trim().length > 20) {
      return res.status(400).json({ error: 'username must be 2–20 characters' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'password must be at least 6 characters' });
    }

    const existing = db.getPlayerByUsername(username.trim());
    if (existing) {
      return res.status(409).json({ error: 'Username already taken' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const player = db.createPlayer({
      id: uuidv4(),
      username: username.trim(),
      passwordHash,
    });

    res.status(201).json({ player: safePlayer(player) });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/auth/login ───────────────────────────────────────────────────────

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'username and password are required' });
    }

    const player = db.getPlayerByUsername(username.trim());
    if (!player) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const match = await bcrypt.compare(password, player.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    res.json({ player: safePlayer(player) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
