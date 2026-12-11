import { NextResponse } from 'next/server';

/**
 * Catch-all for unknown API paths.
 *
 * Without this, an unknown path under /api/ falls through to the Next.js
 * not-found page, which is HTML. An agent or a client that asked for JSON
 * gets HTML back and cannot tell whether the endpoint is missing, broken, or
 * intentionally refusing. Answering with a JSON error keeps the API surface
 * consistent: everything under /api/ speaks JSON.
 */
export async function GET() {
  return NextResponse.json(
    { error: 'Unknown endpoint', code: 'not_found' },
    { status: 404 },
  );
}

export async function POST() {
  return NextResponse.json(
    { error: 'Unknown endpoint', code: 'not_found' },
    { status: 404 },
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Unknown endpoint', code: 'not_found' },
    { status: 404 },
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Unknown endpoint', code: 'not_found' },
    { status: 404 },
  );
}

export async function PATCH() {
  return NextResponse.json(
    { error: 'Unknown endpoint', code: 'not_found' },
    { status: 404 },
  );
}
