import type { Response } from 'express';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export function sendError(res: Response, statusCode: number, code: string, message: string): void {
  res.status(statusCode).json({ error: { code, message } });
}
