const express = require('express');
const validator = require('validator');
const Owner = require('../models/Owner');
const Worker = require('../models/Worker');
const asyncHandler = require('../utils/asyncHandler');
const { signAuthToken, signOwnerPinToken } = require('../utils/token');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

function validatePassword(password) {
  return typeof password === 'string' && password.length >= 8;
}

function validatePin(pin) {
  return typeof pin === 'string' && /^\d{6}$/.test(pin);
}

/**
 * POST /api/auth/owner/signup
 * Creates a brand-new store/Owner account. This is the only "create new
 * account" flow on the public login page (workers are created by owners).
 */
router.post(
  '/owner/signup',
  asyncHandler(async (req, res) => {
    const { storeName, email, password, pin } = req.body;

    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!validatePassword(password)) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }
    if (!validatePin(pin)) {
      return res.status(400).json({ message: 'PIN must be exactly 6 digits.' });
    }

    const existing = await Owner.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const pinHash = await Owner.hashPin(pin);
    const owner = await Owner.create({
      storeName: storeName || 'My Boutique',
      email: email.toLowerCase(),
      password,
      pinHash,
      notificationEmail: email.toLowerCase(),
    });

    const token = signAuthToken({ id: owner._id.toString(), role: 'owner', ownerId: owner._id.toString() });
    res.status(201).json({ token, user: { ...owner.toJSON(), role: 'owner' } });
  })
);

/**
 * POST /api/auth/login
 * Shared login endpoint for both owners and workers, distinguished by
 * trying the Owner collection first, then Worker. Returns role in the
 * response so the frontend knows where to route the user.
 */
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const normalizedEmail = email.toLowerCase().trim();

    const owner = await Owner.findOne({ email: normalizedEmail });
    if (owner && (await owner.comparePassword(password))) {
      const token = signAuthToken({ id: owner._id.toString(), role: 'owner', ownerId: owner._id.toString() });
      return res.json({ token, user: { ...owner.toJSON(), role: 'owner' } });
    }

    const worker = await Worker.findOne({ email: normalizedEmail }).populate('owner', 'storeName');
    if (worker && worker.active && (await worker.comparePassword(password))) {
      const token = signAuthToken({
        id: worker._id.toString(),
        role: 'worker',
        ownerId: worker.owner._id.toString(),
      });
      return res.json({
        token,
        user: { ...worker.toJSON(), role: 'worker', storeName: worker.owner.storeName },
      });
    }

    return res.status(401).json({ message: 'Invalid email or password.' });
  })
);

/**
 * POST /api/auth/owner/verify-pin
 * Requires a valid owner login token already. Checks the submitted 6-digit
 * PIN and, if correct, issues a short-lived PIN session token used to
 * unlock the rest of the Owner Portal endpoints.
 */
router.post(
  '/owner/verify-pin',
  requireAuth,
  requireRole('owner'),
  asyncHandler(async (req, res) => {
    const { pin } = req.body;
    if (!validatePin(pin)) {
      return res.status(400).json({ message: 'PIN must be exactly 6 digits.' });
    }

    const owner = await Owner.findById(req.user.id);
    if (!owner) return res.status(404).json({ message: 'Owner account not found.' });

    const match = await owner.comparePin(pin);
    if (!match) {
      return res.status(401).json({ message: 'Incorrect PIN.' });
    }

    const pinToken = signOwnerPinToken({ ownerId: owner._id.toString() });
    res.json({ pinToken });
  })
);

module.exports = router;
