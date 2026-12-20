const { randomInt } = require('crypto');

/** Generate a five-digit public tracking ID, checking existing bookings. */
async function generateTrackingNumber() {
  const Booking = require('../models/Booking');
  for (let attempt = 0; attempt < 100; attempt++) {
    const trackingNumber = `MP${String(randomInt(0, 100000)).padStart(5, '0')}`;
    if (!(await Booking.exists({ trackingNumber }))) return trackingNumber;
  }
  throw new Error('Unable to allocate a tracking ID. Please try again.');
}

module.exports = generateTrackingNumber;
