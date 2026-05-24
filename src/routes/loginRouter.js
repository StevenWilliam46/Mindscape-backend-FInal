const router = require('express').Router();
const ctrl = require('../controllers/LoginController');

router.post('/login', userLogin);

module.exports = router;