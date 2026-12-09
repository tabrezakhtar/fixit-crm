import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { GUEST_SESSION_COOKIE, verifyGuestSession } from '../../../../lib/guest-session';
import { parseRepairJobInput } from '../../../../lib/repair-job-input';
import { setRepairJobArchived, updateRepairJob } from '../../../../lib/repair-jobs';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ reference: string }> }
) {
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

  const { reference } = await params;
  if (isRecord(body) && Object.hasOwn(body, 'archived')) {
    if (Object.keys(body).length !== 1 || typeof body.archived !== 'boolean') {
      return NextResponse.json({ error: 'Invalid archive status.' }, { status: 400 });
    }

    try {
      const archived = await setRepairJobArchived(reference, body.archived);
      if (!archived) {
        return NextResponse.json({ error: 'Repair job not found.' }, { status: 404 });
      }

      return NextResponse.json({ reference, archived: body.archived });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`Repair job archive update failed for ${reference}:`, error);
      return NextResponse.json(
        { error: 'Unable to update repair job archive status.' },
        { status: 500 }
      );
    }
  }

  const input = parseRepairJobInput(body);
  if (typeof input === 'string') {
    return NextResponse.json({ error: input }, { status: 400 });
  }

  try {
    const updatedReference = await updateRepairJob(reference, input);
    if (!updatedReference) {
      return NextResponse.json({ error: 'Repair job not found.' }, { status: 404 });
    }

    return NextResponse.json({ reference: updatedReference });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`Repair job update failed for ${reference}:`, error);
    return NextResponse.json({ error: 'Unable to update repair job.' }, { status: 500 });
  }
}
