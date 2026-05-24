const router = require('express').router();
const {userLogin} = require('../controllers/LoginController');
const {register} = require('../register/login acc/registeracc');
const usermodel = require('../models/user.model');

router.post('/register', async (req, res) => {
  const {username, password} = req.body;
  try {
    const user = await usermodel.create({ username, password });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  const {username, password} = req.body || {};
  try {
    const user = await usermodel.login({ username, password });
    res.json(user);
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

module.exports = router;