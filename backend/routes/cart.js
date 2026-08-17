const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const { protect } = require('../middleware/auth');

// GET /api/cart — get current customer's cart
router.get('/', protect, async (req, res) => {
  try {
    const customer = await Customer.findById(req.user._id).populate('cart.product');
    res.json({ cart: customer.cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/cart/add — add item or increment quantity
router.post('/add', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId required' });

    const customer = await Customer.findById(req.user._id);
    const existingItem = customer.cart.find((item) => item.product.toString() === productId);

    if (existingItem) {
      existingItem.quantity += parseInt(quantity);
    } else {
      customer.cart.push({ product: productId, quantity: parseInt(quantity) });
    }

    await customer.save();
    await customer.populate('cart.product');
    res.json({ cart: customer.cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/cart/update — set quantity (0 removes item)
router.put('/update', protect, async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const customer = await Customer.findById(req.user._id);

    if (parseInt(quantity) <= 0) {
      customer.cart = customer.cart.filter((item) => item.product.toString() !== productId);
    } else {
      const item = customer.cart.find((item) => item.product.toString() === productId);
      if (item) item.quantity = parseInt(quantity);
    }

    await customer.save();
    await customer.populate('cart.product');
    res.json({ cart: customer.cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart/:productId — remove single item
router.delete('/:productId', protect, async (req, res) => {
  try {
    const customer = await Customer.findById(req.user._id);
    customer.cart = customer.cart.filter((item) => item.product.toString() !== req.params.productId);
    await customer.save();
    await customer.populate('cart.product');
    res.json({ cart: customer.cart });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart — clear entire cart
router.delete('/', protect, async (req, res) => {
  try {
    await Customer.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ cart: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
