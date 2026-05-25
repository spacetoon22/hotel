import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  const { email, password } = await request.json();

  const [rows]: any = await db.query(
    'SELECT * FROM users WHERE email = ? AND password = ?',
    [email, password]
  );

  if (rows.length === 0) {
    return NextResponse.json({ success: false, message: 'Email ou mot de passe incorrect' });
  }

  return NextResponse.json({ success: true, user: rows[0] });
}