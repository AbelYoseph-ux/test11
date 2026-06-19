const mongoose = require('mongoose');

// One record per scan/checkout event. This is both the sales ledger
// ("sales from today") and the theft-prevention audit trail (who scanned
// what, when, and whether an alert email was sent successfully).
const scanLogSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'Owner', required: true, index: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },

    itemNameSnapshot: { type: String, required: true },
    barcodeSnapshot: { type: String, required: true },
    priceSnapshot: { type: Number, required: true },

    stockBefore: { type: Number, required: true },
    stockAfter: { type: Number, required: true },

    emailSent: { type: Boolean, default: false },
    emailError: { type: String, default: null },
  },
  { timestamps: true }
);

scanLogSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('ScanLog', scanLogSchema);
