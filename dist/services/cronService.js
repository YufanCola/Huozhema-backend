import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { NotificationService } from './notificationService.js';
const prisma = new PrismaClient();
// Run every hour to check for inactive users
export const initCronJobs = () => {
    cron.schedule('0 * * * *', async () => {
        console.log('[CRON] Checking for inactive users...');
        const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
        try {
            const users = await prisma.user.findMany({
                include: {
                    emergencyContacts: true,
                    checkIns: {
                        orderBy: { timestamp: 'desc' },
                        take: 1
                    }
                }
            });
            for (const user of users) {
                const lastCheckIn = user.checkIns[0];
                const lastTime = lastCheckIn ? lastCheckIn.timestamp : user.createdAt;
                if (lastTime < fortyEightHoursAgo) {
                    console.log(`[CRON] User ${user.name || user.email || user.phone} is inactive for > 48h.`);
                    for (const contact of user.emergencyContacts) {
                        if (contact.email) {
                            await NotificationService.sendAlert(contact.email, contact.name, user.name || 'Your contact', 'email');
                        }
                        if (contact.phone) {
                            await NotificationService.sendAlert(contact.phone, contact.name, user.name || 'Your contact', 'sms');
                        }
                    }
                }
            }
        }
        catch (error) {
            console.error('[CRON] Error checking inactive users:', error);
        }
    });
};
