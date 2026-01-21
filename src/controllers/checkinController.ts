import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware.js';
import { prisma } from '../index.js';

class CheckInController {
    async performCheckIn(req: AuthRequest, res: Response) {
        const userId = req.userId!;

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
                console.log(`[Check-in] User ${userId} already checked in today`);
                return res.status(400).json({ error: 'Already checked in today' });
            }

            const checkIn = await prisma.checkIn.create({
                data: {
                    userId
                }
            });
            console.log(`[Check-in] User ${userId} performed check-in at ${checkIn.timestamp}`);
            res.status(201).json(checkIn);
        } catch (error) {
            console.error(`[Check-in] Perform error for user ${userId}:`, error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async getHistory(req: AuthRequest, res: Response) {
        const userId = req.userId!;

        try {
            const history = await prisma.checkIn.findMany({
                where: { userId },
                orderBy: { timestamp: 'desc' },
                take: 30 // Last 30 days
            });
            console.log(`[Check-in] User ${userId} fetched history (${history.length} records)`);
            res.json(history);
        } catch (error) {
            console.error(`[Check-in] History fetch error for user ${userId}:`, error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async getStatus(req: AuthRequest, res: Response) {
        const userId = req.userId!;

        try {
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

            console.log(`[Check-in] User ${userId} check-in status check: ${!!existingCheckIn}`);
            res.json({ isCheckedIn: !!existingCheckIn });
        } catch (error) {
            console.error(`[Check-in] Status check error for user ${userId}:`, error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

export default new CheckInController();
