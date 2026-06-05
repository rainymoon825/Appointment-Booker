import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { NODE_ENV, SQL_DATABASE_PATH } from '../config/env.js';

const databasePath = resolve(SQL_DATABASE_PATH || './database/appointment-booker.sqlite');
const databaseDirectory = dirname(databasePath);

if (!existsSync(databaseDirectory)) {
    mkdirSync(databaseDirectory, { recursive: true });
}

const db = new DatabaseSync(databasePath);

db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL CHECK (length(trim(name)) >= 2),
        email TEXT NOT NULL UNIQUE CHECK (instr(email, '@') > 1),
        password TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        client_name TEXT NOT NULL CHECK (length(trim(client_name)) >= 2),
        client_email TEXT NOT NULL CHECK (instr(client_email, '@') > 1),
        service TEXT NOT NULL CHECK (length(trim(service)) >= 2),
        starts_at TEXT NOT NULL,
        ends_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'scheduled'
            CHECK (status IN ('scheduled', 'cancelled', 'completed', 'no_show')),
        notes TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CHECK (julianday(ends_at) > julianday(starts_at))
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_user_starts_at
        ON appointments(user_id, starts_at);
`);

const connectToDatabase = async() => {
    console.log(`Connected to SQLite database in ${NODE_ENV || 'development'} mode`);
};

export { db };
export default connectToDatabase;
