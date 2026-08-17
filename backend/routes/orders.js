const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const { protect, adminOnly } = require('../middleware/auth');

// POST /api/orders — place order from cart
router.post('/', protect, async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    const customer = await Customer.findById(req.user._id).populate('cart.product');

    if (!customer.cart || customer.cart.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const items = customer.cart.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      customer: req.user._id,
      items,
      totalAmount,
      shippingAddress: shippingAddress || customer.address,
      paymentStatus: 'paid',
    });

    // Clear cart after order
    customer.cart = [];
    await customer.save();

    res.status(201).json({ order, message: 'Order placed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders — current customer's orders
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ placedAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/all — admin only
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().populate('customer', 'name email').sort({ placedAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id — single order
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    // Allow admin or the customer who placed the order
    if (order.customer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/orders/:id/status — admin only
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
