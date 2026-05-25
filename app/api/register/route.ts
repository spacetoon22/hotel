import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: Request) {
  const { name, email, password } = await request.json();

  // Check if email already exists
  const [existing]: any = await db.query(
    'SELECT * FROM users WHERE email = ?',
    [email]
  );

  if (existing.length > 0) {
    return NextResponse.json({ success: false, message: 'Cet email existe déjà' });
  }

  // Insert new user
  await db.query(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
    [name, email, password]
  );

  return NextResponse.json({ success: true, message: 'Compte créé avec succès' });
}