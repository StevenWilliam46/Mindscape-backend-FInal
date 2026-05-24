const router = require('express').Router();
const ctrl = require('../controllers/loginController');

router.post('/register', registerUser)
router.post('/login', ctrl.userLogin);


module.exports = router;