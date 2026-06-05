import { db } from '../database/sqlite.js';

const safeUserFields = `
    id,
    name,
    email,
    created_at AS createdAt,
    updated_at AS updatedAt
`;

const User = {
    find() {
        return db.prepare(`
            SELECT ${safeUserFields}
            FROM users
            ORDER BY created_at DESC
        `).all();
    },

    findById(id) {
        return db.prepare(`
            SELECT ${safeUserFields}
            FROM users
            WHERE id = ?
        `).get(id);
    },

    findByEmail(email) {
        return db.prepare(`
            SELECT id,
                name,
                email,
                password,
                created_at AS createdAt,
                updated_at AS updatedAt
            FROM users
            WHERE email = ?
        `).get(email.toLowerCase().trim());
    },

    create({ name, email, password }) {
        const result = db.prepare(`
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `).run(name.trim(), email.toLowerCase().trim(), password);

        return this.findById(result.lastInsertRowid);
    },
};

export default User;
