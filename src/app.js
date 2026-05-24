const express = require('express');
const cors = require('cors');
const playerRoutes = require('./routes/playerRoutes');
const loginRouter = require('./routes/loginRouter');
const { register } = require('./register/login acc/registeracc');
const { login } = require('./register/login acc/loginacc');
const usermodel = require('./models/user.model');
const userRoutes = require('./routes/user.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/players', playerRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', loginRouter);

module.exports = app;



