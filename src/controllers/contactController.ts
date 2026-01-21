import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import { prisma } from '../index.js';

class ContactController {
    async getContacts(req: AuthRequest, res: Response) {
        const userId = req.userId!;
        try {
            const contacts = await prisma.emergencyContact.findMany({
                where: { userId }
            });
            console.log(`[Contact] User ${userId} fetched ${contacts.length} contacts`);
            res.json(contacts);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async addContact(req: AuthRequest, res: Response) {
        const userId = req.userId!;
        const { name, phone, email, relationship } = req.body;

        try {
            const count = await prisma.emergencyContact.count({ where: { userId } });
            if (count >= 3) {
                return res.status(400).json({ error: 'Maximum 3 contacts allowed' });
            }

            const contact = await prisma.emergencyContact.create({
                data: {
                    userId,
                    name,
                    phone,
                    email,
                    relationship
                }
            });
            console.log(`[Contact] User ${userId} added contact: ${name} (${phone || email})`);
            res.status(201).json(contact);
        } catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async updateContact(req: AuthRequest, res: Response) {
        const userId = req.userId!;
        const id = req.params.id as string;
        const { name, phone, email, relationship } = req.body;

        try {
            const contact = await prisma.emergencyContact.updateMany({
                where: { id, userId },
                data: { name, phone, email, relationship }
            });

            if (contact.count === 0) {
                console.log(`[Contact] User ${userId} failed to update contact ${id}: Not found`);
                return res.status(404).json({ error: 'Contact not found' });
            }

            console.log(`[Contact] User ${userId} updated contact: ${id}`);
            res.json({ message: 'Contact updated' });
        } catch (error) {
            console.error(`[Contact] Update error for user ${userId}:`, error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async deleteContact(req: AuthRequest, res: Response) {
        const userId = req.userId!;
        const id = req.params.id as string;

        try {
            const result = await prisma.emergencyContact.deleteMany({
                where: { id, userId }
            });

            if (result.count === 0) {
                console.log(`[Contact] User ${userId} failed to delete contact ${id}: Not found`);
                return res.status(404).json({ error: 'Contact not found' });
            }

            console.log(`[Contact] User ${userId} deleted contact: ${id}`);
            res.json({ message: 'Contact deleted' });
        } catch (error) {
            console.error(`[Contact] Delete error for user ${userId}:`, error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

export default new ContactController();
