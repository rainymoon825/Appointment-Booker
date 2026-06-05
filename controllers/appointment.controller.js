import Appointment from '../models/appointment.model.js';

const allowedStatuses = new Set(['scheduled', 'cancelled', 'completed', 'no_show']);

const validateAppointment = ({ clientName, clientEmail, service, startsAt, endsAt, status }, requireAll = true) => {
    if (requireAll && (!clientName || !clientEmail || !service || !startsAt || !endsAt)) {
        const error = new Error('Client name, client email, service, start time, and end time are required');
        error.statusCode = 400;
        throw error;
    }

    if (clientEmail && !/\S+@\S+\.\S+/.test(clientEmail)) {
        const error = new Error('Please enter a valid client email address');
        error.statusCode = 400;
        throw error;
    }

    if (status && !allowedStatuses.has(status)) {
        const error = new Error('Status must be scheduled, cancelled, completed, or no_show');
        error.statusCode = 400;
        throw error;
    }

    if (startsAt && Number.isNaN(Date.parse(startsAt))) {
        const error = new Error('Start time must be a valid date');
        error.statusCode = 400;
        throw error;
    }

    if (endsAt && Number.isNaN(Date.parse(endsAt))) {
        const error = new Error('End time must be a valid date');
        error.statusCode = 400;
        throw error;
    }

    if (startsAt && endsAt && Date.parse(endsAt) <= Date.parse(startsAt)) {
        const error = new Error('End time must be after the start time');
        error.statusCode = 400;
        throw error;
    }
};

export const getAppointments = async(req, res, next) => {
    try {
        const appointments = Appointment.findByUser(req.user.id);

        res.status(200).json({ success: true, data: appointments });
    } catch (error) {
        next(error);
    }
};

export const getUpcomingAppointments = async(req, res, next) => {
    try {
        const appointments = Appointment.findUpcomingByUser(req.user.id);

        res.status(200).json({ success: true, data: appointments });
    } catch (error) {
        next(error);
    }
};

export const getAppointment = async(req, res, next) => {
    try {
        const appointment = Appointment.findById(req.params.id, req.user.id);

        if (!appointment) {
            const error = new Error('Appointment not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({ success: true, data: appointment });
    } catch (error) {
        next(error);
    }
};

export const createAppointment = async(req, res, next) => {
    try {
        validateAppointment(req.body);

        const appointment = Appointment.create({
            ...req.body,
            userId: req.user.id,
        });

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            data: appointment,
        });
    } catch (error) {
        next(error);
    }
};

export const updateAppointment = async(req, res, next) => {
    try {
        validateAppointment(req.body, false);

        const appointment = Appointment.update(req.params.id, req.user.id, req.body);

        if (!appointment) {
            const error = new Error('Appointment not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Appointment updated successfully',
            data: appointment,
        });
    } catch (error) {
        next(error);
    }
};

export const cancelAppointment = async(req, res, next) => {
    try {
        const appointment = Appointment.update(req.params.id, req.user.id, { status: 'cancelled' });

        if (!appointment) {
            const error = new Error('Appointment not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully',
            data: appointment,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteAppointment = async(req, res, next) => {
    try {
        const result = Appointment.delete(req.params.id, req.user.id);

        if (result.changes === 0) {
            const error = new Error('Appointment not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Appointment deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
