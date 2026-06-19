const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// The Owner represents the store account. There is one Owner per store/tenant.
// The owner logs in with email + password to manage the account, and uses a
// separate 6-digit PIN to unlock the Owner Portal (a second factor that keeps
// the portal quick to access in-store without re-typing a full password).
const ownerSchema = new mongoose.Schema(
  {
    storeName: { type: String, required: true, trim: true, default: 'My Boutique' },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 8 },

    // Hashed 6-digit PIN used to access the Owner Portal
    pinHash: { type: String, required: true },

    // Email address that receives "item scanned/checked out" notifications.
    // Defaults to the owner's login email but can be changed in Settings.
    notificationEmail: { type: String, required: true, lowercase: true, trim: true },

    // UI preference, persisted server-side so it's consistent across devices
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },

    lowStockThreshold: { type: Number, default: 5, min: 0 },
  },
  { timestamps: true }
);

// Hash password before save
ownerSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

ownerSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

ownerSchema.methods.comparePin = function comparePin(candidatePin) {
  return bcrypt.compare(candidatePin, this.pinHash);
};

ownerSchema.statics.hashPin = function hashPin(pin) {
  return bcrypt.hash(pin, 12);
};

// Never leak password/pinHash in JSON responses
ownerSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.pinHash;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('Owner', ownerSchema);
