import jwt from 'jsonwebtoken';
import {
  createUser,
  getAllUsers,
  loginUser,
} from '../services/users.service.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await getAllUsers();

  res.status(200).json({
    success: true,
    data: users,
  });
});

export const postUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const user = await createUser({
    name: name || null,
    email,
    password,
  });

  if (!user) {
    throw new AppError('Email already exists', 409);
  }

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: user,
  });
});

export const postLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await loginUser(email, password);

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user,
      token,
    },
  });
});
