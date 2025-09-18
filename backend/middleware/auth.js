const admin = require('firebase-admin');

let firebaseInitialized = false;
let allowUnverifiedTokens = false;
const devBypass = process.env.NODE_ENV !== 'production' || process.env.ALLOW_DEV_BYPASS === 'true';

// Try to initialize Firebase Admin SDK
if (!admin.apps.length) {
  try {
    const useApplicationDefault = !!process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (useApplicationDefault) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
      firebaseInitialized = true;
    } else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        }),
      });
      firebaseInitialized = true;
    } else {
      // No credentials provided
      allowUnverifiedTokens = process.env.ALLOW_UNVERIFIED_TOKENS !== 'false';
      console.warn('[Auth] Firebase Admin credentials not found. ALLOW_UNVERIFIED_TOKENS=', allowUnverifiedTokens);
      if (!allowUnverifiedTokens) {
        throw new Error('Missing Firebase credentials and unverified tokens are disabled. Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_* env vars, or ALLOW_UNVERIFIED_TOKENS=true for local dev.');
      }
    }
  } catch (err) {
    // Initialization failed
    allowUnverifiedTokens = process.env.ALLOW_UNVERIFIED_TOKENS !== 'false';
    console.warn('[Auth] Firebase Admin init failed. Falling back to unverified tokens:', err.message);
  }
}

function decodeJwtWithoutVerify(idToken) {
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
    return payload || null;
  } catch (_) {
    return null;
  }
}

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      if (devBypass) {
        req.user = { uid: 'dev-user', email: null, name: 'Dev User', picture: null };
        return next();
      }
      return res.status(401).json({ error: 'Access token required' });
    }

    if (firebaseInitialized) {
      try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = {
          uid: decodedToken.uid,
          email: decodedToken.email,
          name: decodedToken.name,
          picture: decodedToken.picture
        };
      } catch (e) {
        if (devBypass || allowUnverifiedTokens) {
          const decoded = decodeJwtWithoutVerify(token) || {};
          req.user = {
            uid: decoded.uid || decoded.user_id || 'dev-user',
            email: decoded.email || null,
            name: decoded.name || 'Dev User',
            picture: decoded.picture || null
          };
        } else {
          throw e;
        }
      }
    } else if (allowUnverifiedTokens || devBypass) {
      const decoded = decodeJwtWithoutVerify(token) || {};
      req.user = {
        uid: decoded.uid || decoded.user_id || 'dev-user',
        email: decoded.email || null,
        name: decoded.name || 'Dev User',
        picture: decoded.picture || null
      };
    } else {
      return res.status(500).json({ error: 'Authentication service not available' });
    }

    next();
  } catch (error) {
    console.error('Auth error:', error);
    if (devBypass) {
      req.user = { uid: 'dev-user', email: null, name: 'Dev User', picture: null };
      return next();
    }
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      if (firebaseInitialized) {
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = {
          uid: decodedToken.uid,
          email: decodedToken.email,
          name: decodedToken.name,
          picture: decodedToken.picture
        };
      } else if (allowUnverifiedTokens) {
        const decoded = decodeJwtWithoutVerify(token) || {};
        req.user = {
          uid: decoded.uid || decoded.user_id || 'dev-user',
          email: decoded.email || null,
          name: decoded.name || 'Dev User',
          picture: decoded.picture || null
        };
      }
    }

    next();
  } catch (error) {
    // Continue without authentication for optional auth
    next();
  }
};

module.exports = { authenticateToken, optionalAuth };
