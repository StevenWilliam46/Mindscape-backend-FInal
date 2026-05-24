const app = require('../app');
const { PORT } = require('./config/env');

app.listen(PORT, () => {
  console.log(`🎮 Mindscape backend running on port ${3000}`);
});
