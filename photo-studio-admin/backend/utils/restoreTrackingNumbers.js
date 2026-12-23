const Booking = require('../models/Booking');

// Restore IDs saved by the previous migration, if it ran during deployment.
async function restoreTrackingNumbers() {
  const result = await Booking.collection.updateMany(
    { legacyTrackingNumber: { $type: 'string' } },
    [
      { $set: { trackingNumber: '$legacyTrackingNumber' } },
      { $unset: 'legacyTrackingNumber' },
    ]
  );
  return result.modifiedCount;
}

module.exports = restoreTrackingNumbers;
