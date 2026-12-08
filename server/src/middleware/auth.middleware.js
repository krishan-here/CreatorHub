import jwt from 'jsonwebtoken';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check whether the token exists and uses Bearer format
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required', 401);
  }

  const token = authHeader.split(' ')[1];

  // Verify the token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Attach the authenticated user's ID to the request
  req.user = {
    id: decoded.userId,
  };

  next();
});
