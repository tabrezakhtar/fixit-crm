import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { GUEST_SESSION_COOKIE, verifyGuestSession } from '../../../lib/guest-session';
import { parseRepairJobInput } from '../../../lib/repair-job-input';
import { createRepairJob } from '../../../lib/repair-jobs';

export async function POST(request: Request) {
  const token = (await cookies()).get(GUEST_SESSION_COOKIE)?.value;
  if (!(await verifyGuestSession(token))) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const input = parseRepairJobInput(body);
  if (typeof input === 'string') {
    return NextResponse.json({ error: input }, { status: 400 });
  }

  try {
    const reference = await createRepairJob(input);
    return NextResponse.json({ reference }, { status: 201 });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Repair job creation failed:', error);
    return NextResponse.json({ error: 'Unable to save repair job.' }, { status: 500 });
  }
}
