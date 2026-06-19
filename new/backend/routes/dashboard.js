const express = require('express');
const Item = require('../models/Item');
const ScanLog = require('../models/ScanLog');
const Owner = require('../models/Owner');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole, requireOwnerPin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('owner'), requireOwnerPin);

// GET /api/dashboard - aggregated stats for the Owner Portal home screen
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const ownerId = req.user.ownerId;
    const owner = await Owner.findById(ownerId);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [allItems, todaysScans] = await Promise.all([
      Item.find({ owner: ownerId }),
      ScanLog.find({ owner: ownerId, createdAt: { $gte: startOfToday } })
        .populate('worker', 'name')
        .sort({ createdAt: -1 }),
    ]);

    const threshold = (item) =>
      item.lowStockThreshold !== null && item.lowStockThreshold !== undefined
        ? item.lowStockThreshold
        : owner.lowStockThreshold;

    const outOfStock = allItems.filter((i) => i.stock === 0);
    const lowStock = allItems.filter((i) => i.stock > 0 && i.stock <= threshold(i));

    const salesToday = todaysScans.reduce((sum, log) => sum + log.priceSnapshot, 0);

    res.json({
      totalItems: allItems.length,
      totalStockUnits: allItems.reduce((sum, i) => sum + i.stock, 0),
      outOfStock,
      lowStock,
      salesToday: {
        count: todaysScans.length,
        revenue: salesToday,
        scans: todaysScans.map((log) => ({
          id: log._id,
          itemName: log.itemNameSnapshot,
          price: log.priceSnapshot,
          worker: log.worker ? log.worker.name : 'Unknown',
          time: log.createdAt,
          emailSent: log.emailSent,
        })),
      },
    });
  })
);

module.exports = router;
