const mongoose = require('mongoose');

// Represents a single inventory item/SKU in the boutique.
const itemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'Owner', required: true, index: true },

    name: { type: String, required: true, trim: true },
    // The barcode/QR payload scanned by the worker app. Unique per store.
    barcode: { type: String, required: true, trim: true },

    category: {
      type: String,
      required: true,
      trim: true,
      default: 'Uncategorized',
    },

    price: { type: Number, required: true, min: 0 },
    cost: { type: Number, min: 0, default: 0 },

    stock: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, min: 0, default: null }, // null = use store default

    description: { type: String, trim: true, default: '' },

    // Running counters, useful for the "sales today" dashboard widget without
    // having to aggregate the whole ScanLog collection on every page load.
    totalSold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// A barcode must be unique within a given store, but two different stores
// could (in theory) stock items that share the same barcode/UPC.
itemSchema.index({ owner: 1, barcode: 1 }, { unique: true });

itemSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('Item', itemSchema);
