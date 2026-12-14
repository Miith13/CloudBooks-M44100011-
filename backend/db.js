const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:             process.env.DB_HOST     || 'db',         // Service name in docker-compose.yml
  user:             process.env.DB_USER     || 'cloudbooks_user',
  password:         process.env.DB_PASSWORD || 'cloudbooks_password',
  database:         process.env.DB_NAME     || 'cloudbooks_db',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit:    10,    // Max 10 simultaneous DB operations
  queueLimit:         0     // Queue unlimited requests (0 = no limit)
});

pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected — pool ready');
    conn.release();
  })
  .catch(err => console.error('❌ MySQL connection error:', err.message));

module.exports = pool;