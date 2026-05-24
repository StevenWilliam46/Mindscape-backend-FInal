const login = require('./loginacc');

const loginController = {
  login: async (req, res) => {
    // Implementation for login logic
        const {username, password} = req.body;

        if (!username || !password) {
            return res.status(400).json({error: 'username and password are required'});

        }
        const result = await Login.login(username, password);
        if (result.success) {
            res.json({message: 'Login successful', player: result.player});
        } else {
            res.status(401).json({error: 'Invalid username or password'});
        }
  }
};

module.exports = loginController;