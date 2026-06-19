const express = require('express');
const validator = require('validator');
const Worker = require('../models/Worker');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole, requireOwnerPin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('owner'), requireOwnerPin);

// GET /api/workers - list all worker accounts for this store
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const workers = await Worker.find({ owner: req.user.ownerId }).sort({ createdAt: -1 });
    res.json(workers);
  })
);

// POST /api/workers - owner creates a new worker login
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !validator.isEmail(email)) {
      return res.status(400).json({ message: 'Name and a valid email are required.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    const existing = await Worker.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'A worker with that email already exists.' });
    }

    const worker = await Worker.create({
      name,
      email: email.toLowerCase(),
      password,
      owner: req.user.ownerId,
    });

    res.status(201).json(worker);
  })
);

// PUT /api/workers/:id - edit name/active status, or reset password
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const worker = await Worker.findOne({ _id: req.params.id, owner: req.user.ownerId });
    if (!worker) return res.status(404).json({ message: 'Worker not found.' });

    const { name, active, password } = req.body;
    if (name) worker.name = name;
    if (active !== undefined) worker.active = active;
    if (password) {
      if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters.' });
      }
      worker.password = password;
    }

    await worker.save();
    res.json(worker);
  })
);

// DELETE /api/workers/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const worker = await Worker.findOneAndDelete({ _id: req.params.id, owner: req.user.ownerId });
    if (!worker) return res.status(404).json({ message: 'Worker not found.' });
    res.json({ message: 'Worker removed.' });
  })
);

module.exports = router;
