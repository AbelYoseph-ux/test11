const express = require('express');
const Item = require('../models/Item');
const asyncHandler = require('../utils/asyncHandler');
const { requireAuth, requireRole, requireOwnerPin } = require('../middleware/auth');

const router = express.Router();

// All item-management routes require: logged in as owner + verified PIN session
router.use(requireAuth, requireRole('owner'), requireOwnerPin);

// GET /api/items - list all items for this store, with optional search/category filter
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search, category } = req.query;
    const query = { owner: req.user.ownerId };
    if (category && category !== 'all') query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
      ];
    }
    const items = await Item.find(query).sort({ createdAt: -1 });
    res.json(items);
  })
);

// GET /api/items/categories - distinct category list, for filter dropdowns
router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await Item.distinct('category', { owner: req.user.ownerId });
    res.json(categories.sort());
  })
);

// POST /api/items - add a new item
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, barcode, category, price, cost, stock, lowStockThreshold, description } = req.body;

    if (!name || !barcode || price === undefined) {
      return res.status(400).json({ message: 'Name, barcode, and price are required.' });
    }

    const item = await Item.create({
      owner: req.user.ownerId,
      name,
      barcode,
      category: category || 'Uncategorized',
      price,
      cost: cost || 0,
      stock: stock ?? 0,
      lowStockThreshold: lowStockThreshold ?? null,
      description: description || '',
    });

    res.status(201).json(item);
  })
);

// PUT /api/items/:id - edit item details/price/stock
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Item.findOne({ _id: req.params.id, owner: req.user.ownerId });
    if (!item) return res.status(404).json({ message: 'Item not found.' });

    const editable = ['name', 'barcode', 'category', 'price', 'cost', 'stock', 'lowStockThreshold', 'description'];
    editable.forEach((field) => {
      if (req.body[field] !== undefined) item[field] = req.body[field];
    });

    await item.save();
    res.json(item);
  })
);

// DELETE /api/items/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Item.findOneAndDelete({ _id: req.params.id, owner: req.user.ownerId });
    if (!item) return res.status(404).json({ message: 'Item not found.' });
    res.json({ message: 'Item deleted.' });
  })
);

module.exports = router;
