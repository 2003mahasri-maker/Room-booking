const crypto = require('crypto');

const generateBookingId = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `MHL-${y}${m}${d}-${rand}`;
};

module.exports = generateBookingId;
