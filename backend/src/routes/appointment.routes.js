import { Router } from 'express';
import { listAppointments, createAppointment, deleteAppointment } from '../controllers/appointment.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, listAppointments);
router.post('/', requireAuth, createAppointment);
router.delete('/:id', requireAuth, deleteAppointment);

export default router;


