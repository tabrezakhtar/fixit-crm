/** @jest-environment node */

import { cookies } from 'next/headers';
import { GUEST_SESSION_COOKIE, verifyGuestSession } from '../../../lib/guest-session';
import { createRepairJob } from '../../../lib/repair-jobs';
import { POST } from './route';

jest.mock('next/headers', () => ({ cookies: jest.fn() }));
jest.mock('../../../lib/repair-jobs', () => ({ createRepairJob: jest.fn() }));
jest.mock('../../../lib/guest-session', () => ({
  GUEST_SESSION_COOKIE: 'fixitcrm_session',
  verifyGuestSession: jest.fn(),
}));

const mockCookieGet = jest.fn();

describe('POST /api/repair-jobs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCookieGet.mockReturnValue({ value: 'session-token' });
    jest.mocked(cookies).mockResolvedValue({ get: mockCookieGet } as never);
  });

  it('rejects requests without a valid guest session', async () => {
    jest.mocked(verifyGuestSession).mockResolvedValue(false);

    const response = await POST(
      new Request('http://localhost/api/repair-jobs', { method: 'POST' })
    );

    expect(response.status).toBe(401);
    expect(createRepairJob).not.toHaveBeenCalled();
  });

  it('rejects incomplete repair job details', async () => {
    jest.mocked(verifyGuestSession).mockResolvedValue(true);

    const response = await POST(
      new Request('http://localhost/api/repair-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerFirstName: 'Alex' }),
      })
    );

    expect(response.status).toBe(400);
    expect(createRepairJob).not.toHaveBeenCalled();
  });

  it('saves valid repair job details and returns its reference', async () => {
    jest.mocked(verifyGuestSession).mockResolvedValue(true);
    jest.mocked(createRepairJob).mockResolvedValue('RJ-AB1234');

    const response = await POST(
      new Request('http://localhost/api/repair-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerFirstName: 'Alex',
          customerLastName: 'Smith',
          customerEmail: 'alex@example.com',
          phoneNumber: '020 1234 5678',
          equipmentType: 'Laptop',
          issueDescription: 'Screen replacement',
          estimatedCost: 125.5,
          priority: 'high',
        }),
      })
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({ reference: 'RJ-AB1234' });
    expect(createRepairJob).toHaveBeenCalledWith(
      expect.objectContaining({
        customerEmail: 'alex@example.com',
        estimatedCost: 125.5,
        priority: 'High',
      })
    );
    expect(mockCookieGet).toHaveBeenCalledWith(GUEST_SESSION_COOKIE);
  });
});
