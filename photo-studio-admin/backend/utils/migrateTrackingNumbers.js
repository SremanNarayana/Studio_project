const Booking = require('../models/Booking');
const generateTrackingNumber = require('./generateTrackingNumber');

// Preserve old IDs so previously shared tracking links and messages still work.
async function migrateTrackingNumbers() {
  const cursor = Booking.find({ trackingNumber: /^MP-\d{2}-\d{3,}$/i }).select('_id trackingNumber').lean().cursor();
  let updated = 0;
  for await (const booking of cursor) {
    for (let attempt = 0; attempt < 100; attempt++) {
      const trackingNumber = await generateTrackingNumber();
      try {
        const result = await Booking.updateOne(
          { _id: booking._id, trackingNumber: booking.trackingNumber },
          { $set: { trackingNumber, legacyTrackingNumber: booking.trackingNumber.toUpperCase() } }
        );
        updated += result.modifiedCount;
        break;
      } catch (error) {
        if (error.code !== 11000 || !error.keyPattern?.trackingNumber) throw error;
        if (attempt === 99) throw error;
      }
    }
  }
  return updated;
}

module.exports = migrateTrackingNumbers;
