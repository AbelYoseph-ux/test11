// Run with: npm run seed
// Creates a single initial Owner account from the SEED_* environment
// variables, so you have credentials to log in with on first launch.
require('dotenv').config();
const mongoose = require('mongoose');
const Owner = require('../models/Owner');

async function seed() {
  const { MONGO_URI, SEED_OWNER_EMAIL, SEED_OWNER_PASSWORD, SEED_OWNER_PIN, SEED_STORE_NAME } = process.env;

  if (!MONGO_URI || !SEED_OWNER_EMAIL || !SEED_OWNER_PASSWORD || !SEED_OWNER_PIN) {
    console.error('Missing required SEED_* or MONGO_URI environment variables. Check your .env file.');
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);

  const existing = await Owner.findOne({ email: SEED_OWNER_EMAIL.toLowerCase() });
  if (existing) {
    console.log(`Owner account already exists for ${SEED_OWNER_EMAIL}. Nothing to do.`);
    process.exit(0);
  }

  const pinHash = await Owner.hashPin(SEED_OWNER_PIN);
  await Owner.create({
    storeName: SEED_STORE_NAME || 'My Boutique',
    email: SEED_OWNER_EMAIL.toLowerCase(),
    password: SEED_OWNER_PASSWORD,
    pinHash,
    notificationEmail: SEED_OWNER_EMAIL.toLowerCase(),
  });

  console.log('✅ Owner account created:');
  console.log(`   Email: ${SEED_OWNER_EMAIL}`);
  console.log(`   Password: ${SEED_OWNER_PASSWORD}`);
  console.log(`   PIN: ${SEED_OWNER_PIN}`);
  console.log('   You can change all of these after logging in.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
