const register = require('./registeracc');

const registerController = {
  register: async (req, res) => {
    // Implementation for registration logic
    const {username, password} = req.body;

    if (!username || !password) {
        return res.status(400).json({error: 'username and password are required'});
    }
    const result = await register.register(username, password);
    if (result.success) {
        res.status(201).json({message: 'User registered successfully'});
    } else {
        res.status(400).json({error: result.error});
    }
  }
};

module.exports = registerController;