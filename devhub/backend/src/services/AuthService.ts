import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma';
import { config } from '../config/env';
import { AppError } from '../middlewares/error';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export class AuthService {
  async signup(data: z.infer<typeof signupSchema>) {
    const { email, password, name } = signupSchema.parse(data);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('User already exists', 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
      },
    });

    const token = this.generateToken(user.id);

    return { user: { id: user.id, email: user.email, name: user.name }, token };
  }

  async login(data: z.infer<typeof loginSchema>) {
    const { email, password } = loginSchema.parse(data);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = this.generateToken(user.id);

    return { user: { id: user.id, email: user.email, name: user.name }, token };
  }

  private generateToken(userId: string) {
    return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
  }
}
