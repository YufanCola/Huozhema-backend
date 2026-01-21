import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const prisma = new PrismaClient();
async function main() {
    const passwordHash = await bcrypt.hash('123456', 10);
    const user = await prisma.user.upsert({
        where: { email: 'test@example.com' },
        update: { passwordHash },
        create: {
            email: 'test@example.com',
            name: '测试用户',
            passwordHash: passwordHash,
            emergencyContacts: {
                create: [
                    {
                        name: '紧急联系人1',
                        phone: '13800138000',
                        relationship: '家人'
                    }
                ]
            }
        },
    });
    console.log('测试账号生成成功:');
    console.log('账号: test@example.com');
    console.log('密码: 123456');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
