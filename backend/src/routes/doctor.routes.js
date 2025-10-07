import { Router } from 'express';
import { listDoctors, createDoctor, updateDoctor, deleteDoctor, getMyDoctorProfile } from '../controllers/doctor.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', listDoctors);
router.get('/me', requireAuth, requireRole('doctor'), getMyDoctorProfile);
router.post('/', requireAuth, requireRole('admin'), createDoctor);
router.put('/:id', requireAuth, requireRole('admin'), updateDoctor);
router.delete('/:id', requireAuth, requireRole('admin'), deleteDoctor);

export default router;


