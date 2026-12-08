import express from 'express';

import upload from '../config/multer.js';
import {
  getIdeaMedia,
  getSingleMedia,
  postMedia,
  removeMedia,
} from '../controllers/media.controller.js';

const router = express.Router({ mergeParams: true });

router.route('/').post(upload.single('file'), postMedia).get(getIdeaMedia);

router.route('/:mediaId').get(getSingleMedia).delete(removeMedia);

export default router;
