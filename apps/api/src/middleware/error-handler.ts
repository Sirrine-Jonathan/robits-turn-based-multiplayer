import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', error);

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: error.details
    });
  }

  if (error.code === 'P2002') { // Prisma unique constraint error
    return res.status(409).json({
      success: false,
      error: 'Resource already exists'
    });
  }

  if (error.code === 'P2025') { // Prisma record not found error
    return res.status(404).json({
      success: false,
      error: 'Resource not found'
    });
  }

  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
};
