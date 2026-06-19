const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Workers are created by the Owner (no public self-registration). They log
// in with email + password and only ever see the Worker Portal / scanner.
const workerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8 },

    // Every worker belongs to exactly one store/owner
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'Owner', required: true },

    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

workerSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

workerSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

workerSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('Worker', workerSchema);
