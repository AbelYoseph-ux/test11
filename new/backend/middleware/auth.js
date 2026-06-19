const { verifyAuthToken, verifyOwnerPinToken } = require('../utils/token');
const Owner = require('../models/Owner');
const Worker = require('../models/Worker');

function getBearerToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

// Verifies a normal login token (owner OR worker) and attaches req.user
async function requireAuth(req, res, next) {
  try {
    const token = getBearerToken(req);
    if (!token) return res.status(401).json({ message: 'Not authenticated. Please log in.' });

    const decoded = verifyAuthToken(token);
    req.user = decoded; // { id, role: 'owner' | 'worker', ownerId }
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: 'You do not have permission to access this resource.' });
    }
    return next();
  };
}

// For routes that additionally require a verified owner PIN session
// (i.e. the actual Owner Portal data, not just the owner's basic login)
async function requireOwnerPin(req, res, next) {
  try {
    const header = req.headers['x-owner-pin-token'];
    if (!header) {
      return res.status(403).json({ message: 'Owner PIN verification required.' });
    }
    const decoded = verifyOwnerPinToken(header);
    if (decoded.ownerId !== req.user.id && decoded.ownerId !== req.user.ownerId) {
      return res.status(403).json({ message: 'PIN session does not match this account.' });
    }
    return next();
  } catch (err) {
    return res.status(403).json({ message: 'PIN session expired. Please re-enter your PIN.' });
  }
}

module.exports = { requireAuth, requireRole, requireOwnerPin };
