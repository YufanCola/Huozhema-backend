import { prisma } from '../index.js';
class ContactController {
    async getContacts(req, res) {
        const userId = req.userId;
        try {
            const contacts = await prisma.emergencyContact.findMany({
                where: { userId }
            });
            res.json(contacts);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async addContact(req, res) {
        const userId = req.userId;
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
            res.status(201).json(contact);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async updateContact(req, res) {
        const userId = req.userId;
        const id = req.params.id;
        const { name, phone, email, relationship } = req.body;
        try {
            const contact = await prisma.emergencyContact.updateMany({
                where: { id, userId },
                data: { name, phone, email, relationship }
            });
            if (contact.count === 0) {
                return res.status(404).json({ error: 'Contact not found' });
            }
            res.json({ message: 'Contact updated' });
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async deleteContact(req, res) {
        const userId = req.userId;
        const id = req.params.id;
        try {
            const result = await prisma.emergencyContact.deleteMany({
                where: { id, userId }
            });
            if (result.count === 0) {
                return res.status(404).json({ error: 'Contact not found' });
            }
            res.json({ message: 'Contact deleted' });
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
export default new ContactController();
