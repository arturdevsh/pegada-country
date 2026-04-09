import { doubleCsrf } from 'csrf-csrf';
import { config } from '../config/env';

const { generateToken, doubleCsrfProtection } = doubleCsrf({
  getSecret: () => config.CSRF_SECRET,
  cookieName: '__Host-psifi.x-csrf-token',
  cookieOptions: {
    sameSite: 'strict',
    path: '/',
    secure: config.NODE_ENV === 'production',
  },
  size: 64,
  getTokenFromRequest: (req) => req.headers['x-csrf-token'] as string,
});

export { generateToken, doubleCsrfProtection };
