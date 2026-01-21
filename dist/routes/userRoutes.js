import { Router } from 'express';
import checkinController from '../controllers/checkinController.js';
import contactController from '../controllers/contactController.js';
import { authenticate } from '../middlewares/authMiddleware.js';
const router = Router();
// Check-in
router.post('/checkin', authenticate, checkinController.performCheckIn);
router.get('/history', authenticate, checkinController.getHistory);
// Emergency Contacts
router.get('/contacts', authenticate, contactController.getContacts);
router.post('/contacts', authenticate, contactController.addContact);
router.put('/contacts/:id', authenticate, contactController.updateContact);
router.delete('/contacts/:id', authenticate, contactController.deleteContact);
export default router;
