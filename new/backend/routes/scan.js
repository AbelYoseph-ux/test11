const express = require('express');
const Item = require('../models/Item');
const Worker = require('../models/Worker');
const Owner = require('../models/Owner');
const ScanLog = require('../models/ScanLog');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const { sendScanAlertEmail } = require('../utils/email');

const router = express.Router();

/**
 * POST /api/scan
 * Called by the Worker Portal when a barcode/QR code is scanned via camera.
 * Instantly checks the item out: decrements stock by 1, logs the event,
 * and emails the owner. Designed to be fast and tolerant of email failures
 * (the inventory update always succeeds/fails independently of the email).
 */
router.post(
  '/',
  requireAuth,
  requireRole('worker'),
  asyncHandler(async (req, res) => {
    const { barcode } = req.body;
    if (!barcode || !barcode.trim()) {
      return res.status(400).json({ message: 'No barcode was provided.' });
    }

    const item = await Item.findOne({ owner: req.user.ownerId, barcode: barcode.trim() });
    if (!item) {
      return res.status(404).json({ message: `No item found for barcode "${barcode}".` });
    }
    if (item.stock <= 0) {
      return res.status(409).json({ message: `"${item.name}" is already out of stock.` });
    }

    const worker = await Worker.findById(req.user.id);
    const owner = await Owner.findById(req.user.ownerId);

    const stockBefore = item.stock;
    item.stock -= 1;
    item.totalSold += 1;
    await item.save();

    const log = await ScanLog.create({
      owner: req.user.ownerId,
      item: item._id,
      worker: worker._id,
      itemNameSnapshot: item.name,
      barcodeSnapshot: item.barcode,
      priceSnapshot: item.price,
      stockBefore,
      stockAfter: item.stock,
    });

    // Send the notification email, but never let an email failure surface
    // as a failed checkout — the scan/checkout itself already succeeded.
    try {
      await sendScanAlertEmail({
        toEmail: owner.notificationEmail,
        itemName: item.name,
        barcode: item.barcode,
        workerName: worker.name,
        stockAfter: item.stock,
        price: item.price,
      });
      log.emailSent = true;
    } catch (err) {
      log.emailSent = false;
      log.emailError = err.message;
      console.error('Failed to send scan alert email:', err.message);
    }
    await log.save();

    res.json({
      message: `${item.name} checked out successfully.`,
      item,
      emailSent: log.emailSent,
    });
  })
);

module.exports = router;
