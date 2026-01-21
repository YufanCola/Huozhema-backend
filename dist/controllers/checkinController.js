import { prisma } from '../index.js';
class CheckInController {
    async performCheckIn(req, res) {
        const userId = req.userId;
        try {
            // Check if already checked in today (optional but good for UX)
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const existingCheckIn = await prisma.checkIn.findFirst({
                where: {
                    userId,
                    timestamp: {
                        gte: today
                    }
                }
            });
            if (existingCheckIn) {
                return res.status(400).json({ error: 'Already checked in today' });
            }
            const checkIn = await prisma.checkIn.create({
                data: {
                    userId
                }
            });
            res.status(201).json(checkIn);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
    async getHistory(req, res) {
        const userId = req.userId;
        try {
            const history = await prisma.checkIn.findMany({
                where: { userId },
                orderBy: { timestamp: 'desc' },
                take: 30 // Last 30 days
            });
            res.json(history);
        }
        catch (error) {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}
export default new CheckInController();
