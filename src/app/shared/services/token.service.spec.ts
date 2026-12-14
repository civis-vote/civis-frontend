import { TokenService } from './token.service';

describe('TokenService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('clears the stored token and expiry', () => {
    localStorage.setItem('civis-token', 'stale-token');
    localStorage.setItem('civis-token_expires', new Date(Date.now() + 3600e3).toISOString());
    const service = new TokenService();

    service.clearToken();

    expect(service.token).toBe('');
    expect(service.expiresAt).toBe('');
    expect(localStorage.getItem('civis-token')).toBeNull();
    expect(localStorage.getItem('civis-token_expires')).toBeNull();
  });
});
