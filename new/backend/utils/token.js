const jwt = require('jsonwebtoken');

// Worker / Owner-account tokens (full login session)
function signAuthToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
  });
}

function verifyAuthToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

// Separate, short-lived token issued only after a correct PIN entry,
// required to access any Owner Portal route. Keeping this distinct from
// the regular auth token means a leaked worker token can never unlock
// owner-only data, and the PIN session can be made to expire independently.
function signOwnerPinToken(payload) {
  return jwt.sign(payload, process.env.OWNER_JWT_SECRET, {
    expiresIn: process.env.OWNER_JWT_EXPIRES_IN || '8h',
  });
}

function verifyOwnerPinToken(token) {
  return jwt.verify(token, process.env.OWNER_JWT_SECRET);
}

module.exports = {
  signAuthToken,
  verifyAuthToken,
  signOwnerPinToken,
  verifyOwnerPinToken,
};
