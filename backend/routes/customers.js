const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const { protect, adminOnly } = require('../middleware/auth');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/customers/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

    const existing = await Customer.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const customer = await Customer.create({ name, email, password });
    const token = generateToken(customer._id);
    res.status(201).json({
      token,
      customer: { _id: customer._id, name: customer.name, email: customer.email, role: customer.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/customers/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const customer = await Customer.findOne({ email });
    if (!customer || !(await customer.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(customer._id);
    res.json({
      token,
      customer: { _id: customer._id, name: customer.name, email: customer.email, role: customer.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/customers/profile
router.get('/profile', protect, (req, res) => {
  const { _id, name, email, role, address, createdAt } = req.user;
  res.json({ _id, name, email, role, address, createdAt });
});

// PUT /api/customers/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, address } = req.body;
    const customer = await Customer.findByIdAndUpdate(
      req.user._id,
      { name, address },
      { new: true, runValidators: true }
    ).select('-password');
    res.json(customer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/customers — admin only
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const customers = await Customer.find().select('-password -cart').sort({ createdAt: -1 });
    res.json({ customers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/customers/:id — admin only
router.get('/:id', protect, adminOnly, async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).select('-password');
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
