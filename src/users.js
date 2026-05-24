// src/routes/users.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./controllers/authController');

router.get('/',          (req, res) => res.json({ message: 'Welcome to the Users API' }));
router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);

module.exports = router;