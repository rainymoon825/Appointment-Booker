import { Router } from 'express';

import {
    cancelAppointment,
    createAppointment,
    deleteAppointment,
    getAppointment,
    getAppointments,
    getUpcomingAppointments,
    updateAppointment,
} from '../controllers/appointment.controller.js';
import authorize from '../middlewares/auth.middleware.js';

const appointmentRouter = Router();

appointmentRouter.use(authorize);

appointmentRouter.get('/', getAppointments);
appointmentRouter.get('/upcoming', getUpcomingAppointments);
appointmentRouter.get('/:id', getAppointment);
appointmentRouter.post('/', createAppointment);
appointmentRouter.put('/:id', updateAppointment);
appointmentRouter.patch('/:id/cancel', cancelAppointment);
appointmentRouter.delete('/:id', deleteAppointment);

export default appointmentRouter;
