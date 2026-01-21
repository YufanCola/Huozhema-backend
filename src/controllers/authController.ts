import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';

class AuthController {
    async register(req: Request, res: Response) {
        const { email, phone, password, name } = req.body;

        if (!email && !phone) {
            return res.status(400).json({ error: 'Email or phone is required' });
        }

        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        try {
            const passwordHash = await bcrypt.hash(password, 10);
            const user = await prisma.user.create({
                data: {
                    email,
                    phone,
                    passwordHash,
                    name
                }
            });

            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
            console.log(`[Auth] User registered successfully: ${email || phone}`);
            res.status(201).json({ user: { id: user.id, email, phone, name }, token });
        } catch (error: any) {
            if (error.code === 'P2002') {
                console.log(`[Auth] Registration failed: User already exists (${email || phone})`);
                return res.status(400).json({ error: 'User already exists' });
            }
            console.error('[Auth] Registration error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }

    async login(req: Request, res: Response) {
        const { identity, password } = req.body; // identity can be email or phone

        if (!identity || !password) {
            return res.status(400).json({ error: 'Identity and password are required' });
        }

        try {
            const user = await prisma.user.findFirst({
                where: {
                    OR: [
                        { email: identity },
                        { phone: identity }
                    ]
                }
            });

            if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
                console.log(`[Auth] Login failed: Invalid credentials for identity: ${identity}`);
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            console.log(`[Auth] Login successful for user: ${user.email || user.phone}`);
            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
            res.json({ user: { id: user.id, email: user.email, phone: user.phone, name: user.name }, token });
        } catch (error) {
            console.error('[Auth] Login error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

export default new AuthController();
