import type { Request, Response, NextFunction } from 'express';
import UserController from '../controllers/v1/user.js'
import jwt, { SignOptions } from ''

const TEST_JWT_SECRET = process.env.TEST_JWT_SECRET;

export const createTestToken = (): string => {
    const payload = {
        id: test-user001
    }
}
