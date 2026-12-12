import express from 'express';
import {
  getIdeaMedia,
  getSingleMedia,
  postMedia,
  postMediaSign,
} from '../controllers/media.controller.js';

const router = express.Router({ mergeParams: true });

router.route('/').post(postMedia).get(getIdeaMedia);

router.route('/sign').get(postMediaSign);

router.route('/:mediaId').get(getSingleMedia);
export default router;
