export class NotificationService {
    static async sendAlert(to, contactName, userName, method) {
        console.log(`[ALERT] Sending ${method} to ${contactName} (${to}):`);
        console.log(`Message: "Hello ${contactName}, ${userName} has not checked in for over 48 hours. Please check on them."`);
        // Here you would integrate with Twilio (SMS) or SendGrid/Nodemailer (Email)
        return true;
    }
}
