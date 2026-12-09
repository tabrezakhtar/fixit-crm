/** @jest-environment node */

import { cookies } from 'next/headers';
import { GUEST_SESSION_COOKIE, verifyGuestSession } from '../../../../lib/guest-session';
import { setRepairJobArchived, updateRepairJob } from '../../../../lib/repair-jobs';
import { PATCH } from './route';

jest.mock('next/headers', () => ({ cookies: jest.fn() }));
jest.mock('../../../../lib/repair-jobs', () => ({
  setRepairJobArchived: jest.fn(),
  updateRepairJob: jest.fn(),
}));
jest.mock('../../../../lib/guest-session', () => ({
  GUEST_SESSION_COOKIE: 'fixitcrm_session',
  verifyGuestSession: jest.fn(),
}));

const mockCookieGet = jest.fn();

describe('PATCH /api/repair-jobs/[reference]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCookieGet.mockReturnValue({ value: 'session-token' });
    jest.mocked(cookies).mockResolvedValue({ get: mockCookieGet } as never);
    jest.mocked(verifyGuestSession).mockResolvedValue(true);
  });

  it('saves archive and unarchive flags', async () => {
    jest.mocked(setRepairJobArchived).mockResolvedValue(true);

    const response = await PATCH(
      new Request('http://localhost/api/repair-jobs/RJ-AB1234', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: false }),
      }),
      { params: Promise.resolve({ reference: 'RJ-AB1234' }) }
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      reference: 'RJ-AB1234',
      archived: false,
    });
    expect(setRepairJobArchived).toHaveBeenCalledWith('RJ-AB1234', false);
    expect(mockCookieGet).toHaveBeenCalledWith(GUEST_SESSION_COOKIE);
  });

  it('updates validated job fields', async () => {
    jest.mocked(updateRepairJob).mockResolvedValue('RJ-AB1234');

    const response = await PATCH(
      new Request('http://localhost/api/repair-jobs/RJ-AB1234', {
        method: 'PATCH',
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
      }),
      { params: Promise.resolve({ reference: 'RJ-AB1234' }) }
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ reference: 'RJ-AB1234' });
    expect(updateRepairJob).toHaveBeenCalledWith(
      'RJ-AB1234',
      expect.objectContaining({ priority: 'High' })
    );
  });

  it('rejects unauthenticated updates', async () => {
    jest.mocked(verifyGuestSession).mockResolvedValue(false);

    const response = await PATCH(
      new Request('http://localhost/api/repair-jobs/RJ-AB1234', { method: 'PATCH' }),
      { params: Promise.resolve({ reference: 'RJ-AB1234' }) }
    );

    expect(response.status).toBe(401);
    expect(updateRepairJob).not.toHaveBeenCalled();
    expect(setRepairJobArchived).not.toHaveBeenCalled();
  });
});
