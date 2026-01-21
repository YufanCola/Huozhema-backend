import { Router } from 'express';
import checkinController from '../controllers/checkinController.js';
import contactController from '../controllers/contactController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = Router();

// Check-in
router.post('/checkin', authenticate as any, checkinController.performCheckIn);
router.get('/status', authenticate as any, checkinController.getStatus);
router.get('/history', authenticate as any, checkinController.getHistory);

// Emergency Contacts
router.get('/contacts', authenticate as any, contactController.getContacts);
router.post('/contacts', authenticate as any, contactController.addContact);
router.put('/contacts/:id', authenticate as any, contactController.updateContact);
router.delete('/contacts/:id', authenticate as any, contactController.deleteContact);

export default router;
