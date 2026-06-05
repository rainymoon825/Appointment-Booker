import { db } from '../database/sqlite.js';

const appointmentFields = `
    id,
    user_id AS userId,
    client_name AS clientName,
    client_email AS clientEmail,
    service,
    starts_at AS startsAt,
    ends_at AS endsAt,
    status,
    notes,
    created_at AS createdAt,
    updated_at AS updatedAt
`;

const Appointment = {
    findByUser(userId) {
        return db.prepare(`
            SELECT ${appointmentFields}
            FROM appointments
            WHERE user_id = ?
            ORDER BY starts_at ASC
        `).all(userId);
    },

    findUpcomingByUser(userId) {
        return db.prepare(`
            SELECT ${appointmentFields}
            FROM appointments
            WHERE user_id = ?
                AND status = 'scheduled'
                AND datetime(starts_at) >= datetime('now')
            ORDER BY starts_at ASC
        `).all(userId);
    },

    findById(id, userId) {
        return db.prepare(`
            SELECT ${appointmentFields}
            FROM appointments
            WHERE id = ? AND user_id = ?
        `).get(id, userId);
    },

    create({ userId, clientName, clientEmail, service, startsAt, endsAt, notes }) {
        const result = db.prepare(`
            INSERT INTO appointments (
                user_id,
                client_name,
                client_email,
                service,
                starts_at,
                ends_at,
                notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(userId, clientName, clientEmail, service, startsAt, endsAt, notes || null);

        return this.findById(result.lastInsertRowid, userId);
    },

    update(id, userId, appointment) {
        const current = this.findById(id, userId);

        if (!current) {
            return null;
        }

        const nextAppointment = {
            clientName: appointment.clientName ?? current.clientName,
            clientEmail: appointment.clientEmail ?? current.clientEmail,
            service: appointment.service ?? current.service,
            startsAt: appointment.startsAt ?? current.startsAt,
            endsAt: appointment.endsAt ?? current.endsAt,
            status: appointment.status ?? current.status,
            notes: appointment.notes ?? current.notes,
        };

        db.prepare(`
            UPDATE appointments
            SET client_name = ?,
                client_email = ?,
                service = ?,
                starts_at = ?,
                ends_at = ?,
                status = ?,
                notes = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND user_id = ?
        `).run(
            nextAppointment.clientName,
            nextAppointment.clientEmail,
            nextAppointment.service,
            nextAppointment.startsAt,
            nextAppointment.endsAt,
            nextAppointment.status,
            nextAppointment.notes,
            id,
            userId,
        );

        return this.findById(id, userId);
    },

    delete(id, userId) {
        return db.prepare(`
            DELETE FROM appointments
            WHERE id = ? AND user_id = ?
        `).run(id, userId);
    },
};

export default Appointment;
