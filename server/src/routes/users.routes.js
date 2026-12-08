import express from 'express';

import {
  getUsers,
  postLogin,
  postUser,
} from '../controllers/users.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createUserSchema,
  loginUserSchema,
} from '../validators/users.validator.js';

const router = express.Router();

router.get('/', protect, getUsers);
router.post('/', validate(createUserSchema), postUser);
router.post('/login', validate(loginUserSchema), postLogin);

export default router;
