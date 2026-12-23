require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const restoreTrackingNumbers = require('./utils/restoreTrackingNumbers');

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  const restored = await restoreTrackingNumbers();
  if (restored) console.log(`Restored ${restored} original tracking IDs.`);
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
}).catch((error) => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});

// Prevent the process from dying silently on unhandled promise rejections.
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  process.exit(1);
});
