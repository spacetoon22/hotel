import { NextResponse } from "next/server";
import mysql from "mysql2/promise";

export async function POST(request: Request) {
  try {
    const { guestId } = await request.json();

    if (!guestId) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    // 1. Establish secure server connection pool matching your ziton layout
    const connection = await mysql.createConnection({
      host: "127.0.0.1",
      user: "user66",          // Replace with your database user
      password: "password123",          // Replace with your database password
      database: "ziton",
    });

    // 2. Query your newly created users table securely
    const [rows]: any = await connection.execute(
      "SELECT guest_id, name FROM users WHERE guest_id = ? LIMIT 1",
      [guestId.toUpperCase()]
    );

    await connection.end();

    // 3. Evaluate matching metrics
    if (rows.length === 0) {
      return NextResponse.json({ error: "Invalid Guest ID" }, { status: 401 });
    }

    // Return the real user parameters found in your MySQL table
    return NextResponse.json({
      success: true,
      id: rows[0].guest_id,
      name: rows[0].name
    });

  } catch (error: any) {
    console.error("Database Login Error:", error);
    return NextResponse.json({ error: "Server error connection failed" }, { status: 500 });
  }
}