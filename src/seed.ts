import { prisma } from './lib/prisma.js';
import bcrypt from 'bcrypt';

async function main() {

    const passwordHash = await bcrypt.hash('123456', 10);

    try {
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
    } catch (error) {
        console.error('生成测试账号失败:', error);
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
