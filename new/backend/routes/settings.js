const express = require('express');
const validator = require('validator');
const Owner = require('../models/Owner');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole, requireOwnerPin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('owner'), requireOwnerPin);

function validatePin(pin) {
  return typeof pin === 'string' && /^\d{6}$/.test(pin);
}

// GET /api/settings - current settings for the Owner Portal settings page
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const owner = await Owner.findById(req.user.ownerId);
    res.json(owner);
  })
);

// PUT /api/settings/pin - change the 6-digit PIN (requires current PIN)
router.put(
  '/pin',
  asyncHandler(async (req, res) => {
    const { currentPin, newPin } = req.body;
    if (!validatePin(currentPin) || !validatePin(newPin)) {
      return res.status(400).json({ message: 'PINs must be exactly 6 digits.' });
    }

    const owner = await Owner.findById(req.user.ownerId);
    const matches = await owner.comparePin(currentPin);
    if (!matches) {
      return res.status(401).json({ message: 'Current PIN is incorrect.' });
    }

    owner.pinHash = await Owner.hashPin(newPin);
    await owner.save();
    res.json({ message: 'PIN updated successfully.' });
  })
);

// PUT /api/settings/notification-email - change where scan alerts are sent
router.put(
  '/notification-email',
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    const owner = await Owner.findById(req.user.ownerId);
    owner.notificationEmail = email.toLowerCase().trim();
    await owner.save();
    res.json({ message: 'Notification email updated.', notificationEmail: owner.notificationEmail });
  })
);

// PUT /api/settings/theme - toggle dark/light mode (persisted per-owner)
router.put(
  '/theme',
  asyncHandler(async (req, res) => {
    const { theme } = req.body;
    if (!['light', 'dark'].includes(theme)) {
      return res.status(400).json({ message: 'Theme must be "light" or "dark".' });
    }
    const owner = await Owner.findById(req.user.ownerId);
    owner.theme = theme;
    await owner.save();
    res.json({ theme: owner.theme });
  })
);

// PUT /api/settings/store - update store name / low stock default threshold
router.put(
  '/store',
  asyncHandler(async (req, res) => {
    const { storeName, lowStockThreshold } = req.body;
    const owner = await Owner.findById(req.user.ownerId);
    if (storeName) owner.storeName = storeName;
    if (lowStockThreshold !== undefined) owner.lowStockThreshold = lowStockThreshold;
    await owner.save();
    res.json(owner);
  })
);

module.exports = router;
