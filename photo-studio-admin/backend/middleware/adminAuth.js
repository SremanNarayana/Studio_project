const crypto = require('crypto');
const ApiError = require('../utils/ApiError');

function configuredCredentials() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) throw new ApiError(503, 'Admin authentication is not configured');
  return { username, password };
}

function matches(actual, expected) {
  const actualHash = crypto.createHash('sha256').update(actual).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(actualHash, expectedHash);
}

function requireAdminAuth(req, res, next) {
  try {
    const { username, password } = configuredCredentials();
    const header = req.get('authorization') || '';
    const [scheme, encoded] = header.split(' ');
    if (scheme !== 'Basic' || !encoded) throw new ApiError(401, 'Admin sign-in required');
    const decoded = Buffer.from(encoded, 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    const suppliedUsername = separator >= 0 ? decoded.slice(0, separator) : '';
    const suppliedPassword = separator >= 0 ? decoded.slice(separator + 1) : '';
    const usernameMatches = matches(suppliedUsername, username);
    const passwordMatches = matches(suppliedPassword, password);
    if (!usernameMatches || !passwordMatches) {
      throw new ApiError(401, 'Incorrect username or password');
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = { requireAdminAuth, configuredCredentials };
