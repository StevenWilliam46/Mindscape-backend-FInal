const mysql = require('mysql2/promise');

db.connect((err) => {
    if (err) {
        console.error('Connection to Mindscape Database was failed', err);
        process.exit(1);
    }
    console.log('Connected to Mindscape Database');
});


const db = mysql.createConnection({
  host:             process.env.DB_HOST     || 'localhost',
  user:             process.env.DB_USER     || 'root',
  password:         process.env.DB_PASSWORD || '',
  database:         process.env.DB_NAME     || 'mindscape',
  waitForConnections: true,
  connectionLimit:  10,
  queueLimit:       0,
});

async function initDB() {
  await pool.execute(`
    CREATE TABLE REGISTER (
      id            VARCHAR(36)  PRIMARY KEY,
      username      VARCHAR(20)  UNIQUE NOT NULL,
      password_hash TEXT
    )
  `);
  console.log('Register Database is ready');
}

async function initDB() {
  await pool.execute(`
    CREATE TABLE LOGIN (
      id            VARCHAR(36)  PRIMARY KEY,
      username      VARCHAR(20)  UNIQUE NOT NULL,
      password_hash TEXT
    )
  `);
  console.log('Login Database is ready');
}

async function initDB() {
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS players (
      id            VARCHAR(36)  PRIMARY KEY,
      username      VARCHAR(20)  UNIQUE NOT NULL,
      password_hash TEXT
    )
  `);
  console.log('Players database is ready');
}
 
initDB().catch((err) => {
  console.error('Failed to initialize database:', err.message);
  process.exit(1);
});
 

const db = {
  async getPlayerById(id) {
    const [rows] = await pool.execute('SELECT * FROM players WHERE id = ?', [id]);
    return rows[0] || null;
  },
 
  async getPlayerByUsername(username) {
    const [rows] = await pool.execute('SELECT * FROM players WHERE username = ?', [username]);
    return rows[0] || null;
  },
 
  async createPlayer({ id, username, passwordHash}) {
    await pool.execute(
      'INSERT INTO players (id, username, password_hash) VALUES (?, ?, ?)',
      [id, username, passwordHash ?? null]
    );
    return this.getPlayerById(id);
  },
};
 
module.exports = db;
 