import express from 'express';

import {
  getIdea,
  getSingleIdea,
  patchIdea,
  postIdea,
  removeIdea,
} from '../controllers/idea.controller.js';

import { validate } from '../middleware/validate.middleware.js';
import { createIdeaSchema } from '../validators/idea.validator.js';
import mediaRoutes from './media.routes.js';

const router = express.Router();

router.route('/').post(validate(createIdeaSchema), postIdea).get(getIdea);
router.route('/:id').get(getSingleIdea).patch(patchIdea).delete(removeIdea);

router.use('/:ideaId/media', mediaRoutes);

export default router;
