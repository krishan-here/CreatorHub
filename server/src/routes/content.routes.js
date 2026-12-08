import express from 'express';

import {
  getContents,
  patchContent,
  postContent,
  removeContent,
} from '../controllers/content.controller.js';

import {
  createContentSchema,
  updateContentSchema,
} from '../validators/content.validator.js';

import { validate } from '../middleware/validate.middleware.js';

const router = express.Router({ mergeParams: true });

router
  .route('/')
  .post(validate(createContentSchema), postContent)
  .get(getContents);

router
  .route('/:id')
  .patch(validate(updateContentSchema), patchContent)
  .delete(removeContent);

export default router;
