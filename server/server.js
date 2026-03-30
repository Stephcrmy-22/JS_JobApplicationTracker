const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// Database initialization
const dbPath = path.join(__dirname, 'jobs.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Job applications table
    db.run(`
      CREATE TABLE IF NOT EXISTS job_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        submission_id TEXT NOT NULL UNIQUE,
        job_title TEXT NOT NULL,
        submission_date DATE NOT NULL,
        status TEXT NOT NULL,
        company_name TEXT,
        job_url TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);
  });
}

// Middleware to verify JWT
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Invalid token' });
    }
    req.userId = decoded.userId;
    next();
  });
}

// ============ AUTHENTICATION ENDPOINTS ============

// Register
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const hashedPassword = bcryptjs.hashSync(password, 10);

  db.run(
    `INSERT INTO users (username, password) VALUES (?, ?)`,
    [username, hashedPassword],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'Username already exists' });
      }

      const token = jwt.sign({ userId: this.lastID }, JWT_SECRET, { expiresIn: '7d' });
      res.status(201).json({ message: 'User registered', token, userId: this.lastID });
    }
  );
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
    if (err || !user) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    const isPasswordValid = bcryptjs.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', token, userId: user.id });
  });
});

// ============ JOB APPLICATION ENDPOINTS ============

// Get all job applications for user
app.get('/api/applications', verifyToken, (req, res) => {
  db.all(
    `SELECT * FROM job_applications WHERE user_id = ? ORDER BY submission_date DESC`,
    [req.userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );
});

// Get single job application
app.get('/api/applications/:id', verifyToken, (req, res) => {
  db.get(
    `SELECT * FROM job_applications WHERE id = ? AND user_id = ?`,
    [req.params.id, req.userId],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Application not found' });
      }
      res.json(row);
    }
  );
});

// Create new job application
app.post('/api/applications', verifyToken, (req, res) => {
  const { submission_id, job_title, submission_date, status, company_name, job_url, notes } = req.body;

  if (!submission_id || !job_title || !submission_date || !status) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.run(
    `INSERT INTO job_applications 
    (user_id, submission_id, job_title, submission_date, status, company_name, job_url, notes) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.userId, submission_id, job_title, submission_date, status, company_name, job_url, notes],
    function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.status(201).json({
        message: 'Application created',
        id: this.lastID
      });
    }
  );
});

// Update job application
app.put('/api/applications/:id', verifyToken, (req, res) => {
  const { submission_id, job_title, submission_date, status, company_name, job_url, notes } = req.body;

  db.run(
    `UPDATE job_applications 
    SET submission_id = ?, job_title = ?, submission_date = ?, status = ?, company_name = ?, job_url = ?, notes = ?, updated_at = CURRENT_TIMESTAMP 
    WHERE id = ? AND user_id = ?`,
    [submission_id, job_title, submission_date, status, company_name, job_url, notes, req.params.id, req.userId],
    (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ message: 'Application updated' });
    }
  );
});

// Delete job application
app.delete('/api/applications/:id', verifyToken, (req, res) => {
  db.run(
    `DELETE FROM job_applications WHERE id = ? AND user_id = ?`,
    [req.params.id, req.userId],
    (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.json({ message: 'Application deleted' });
    }
  );
});

// ============ ANALYTICS ENDPOINTS ============

// Get analytics data
app.get('/api/analytics', verifyToken, (req, res) => {
  db.all(
    `SELECT status, COUNT(*) as count FROM job_applications WHERE user_id = ? GROUP BY status`,
    [req.userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const analytics = {
        total: 0,
        employer_pending: 0,
        rejections: 0,
        hired: 0,
        byStatus: {}
      };

      rows.forEach(row => {
        analytics.byStatus[row.status] = row.count;
        analytics.total += row.count;

        if (row.status === 'waiting-for-employer') {
          analytics.employer_pending += row.count;
        } else if (row.status === 'rejected') {
          analytics.rejections += row.count;
        } else if (row.status === 'hired') {
          analytics.hired += row.count;
        }
      });

      res.json(analytics);
    }
  );
});

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
