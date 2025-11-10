import pool from '../db.js';

export default function getUsers(req, res) {
  pool.query('SELECT * FROM users ORDER BY id ASC', (error, results) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: 'Error fetching users' });
    }
    res.status(200).json(results.rows);
  });
}
