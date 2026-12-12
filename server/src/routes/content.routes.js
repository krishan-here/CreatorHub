import express from 'express';

import {
  getContents,
  patchContent,
  postContent,
  postContentSubmission,
  removeContent,
} from '../controllers/content.controller.js';

import {
  createContentSchema,
  createContentSubmissionSchema,
  updateContentSchema,
} from '../validators/content.validator.js';

import { validate } from '../middleware/validate.middleware.js';

const router = express.Router({ mergeParams: true });

// Combined submission: Media + multiple platform Content records
router
  .route('/submission')
  .post(validate(createContentSubmissionSchema), postContentSubmission);

// Individual Content CRUD
router
  .route('/')
  .post(validate(createContentSchema), postContent)
  .get(getContents);

router
  .route('/:id')
  .patch(validate(updateContentSchema), patchContent)
  .delete(removeContent);

export default router;
