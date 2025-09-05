import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { database } from '../database.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Admin login
router.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const admin = await database.getAdminByUsername(username);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = bcrypt.compareSync(password, admin.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: '24h' });
    
    res.json({ success: true, token });
  } catch (error) {
    console.error('Error during admin login:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Middleware to verify admin token
export const verifyAdminToken = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Admin routes for options management
router.get('/admin/options', verifyAdminToken, async (req, res) => {
  try {
    const options = await database.getAllOptions();
    res.json({ options });
  } catch (error) {
    console.error('Error fetching options for admin:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/admin/options', verifyAdminToken, async (req, res) => {
  try {
    const { category, name, price } = req.body;
    
    if (!category || !name || price === undefined) {
      return res.status(400).json({ error: 'Category, name, and price are required' });
    }

    const optionId = await database.createOption(category, name, price);
    res.json({ id: optionId, success: true });
  } catch (error) {
    console.error('Error creating option:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/admin/options/:id', verifyAdminToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { category, name, price } = req.body;
    
    if (!category || !name || price === undefined) {
      return res.status(400).json({ error: 'Category, name, and price are required' });
    }

    await database.updateOption(parseInt(id), category, name, price);
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating option:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/admin/options/:id', verifyAdminToken, async (req, res) => {
  try {
    const { id } = req.params;
    await database.deleteOption(parseInt(id));
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting option:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin routes for quotes management
router.get('/admin/quotes', verifyAdminToken, async (req, res) => {
  try {
    const quotes = await database.getAllQuotes();
    res.json({ quotes });
  } catch (error) {
    console.error('Error fetching quotes for admin:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;