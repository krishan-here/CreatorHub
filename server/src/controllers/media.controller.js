import { randomUUID } from 'crypto';
import cloudinary from '../config/cloudinary.js';

import {
  createMedia as createMediaService,
  getMediaByIdeaId as getMediaByIdeaIdService,
  getMediaById as getMediaByIdService,
} from '../services/media.service.js';

import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const postMediaSign = asyncHandler(async (req, res) => {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'creatorhub/media';
  const public_id = `${req.params.ideaId}_${randomUUID()}`;

  const paramsToSign = {
    timestamp,
    folder,
    public_id,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET,
  );

  res.status(201).json({
    success: true,
    message: 'Media signature generated successfully',
    data: {
      signature,
      timestamp,
      folder,
      public_id,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    },
  });
});

export const postMedia = asyncHandler(async (req, res) => {
  await createMediaService(req.params.ideaId, req.body);

  res.status(201).json({
    success: true,
    message: 'Media uploaded successfully',
  });
});

export const getIdeaMedia = asyncHandler(async (req, res) => {
  const media = await getMediaByIdeaIdService(req.params.ideaId);

  res.status(200).json({
    success: true,
    data: media.map((item) => ({
      ...item,
      fileSize: item.fileSize.toString(),
    })),
  });
});

export const getSingleMedia = asyncHandler(async (req, res) => {
  const media = await getMediaByIdService(req.params.mediaId);

  if (!media || media.ideaId !== req.params.ideaId) {
    throw new AppError('Media not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      ...media,
      fileSize: media.fileSize.toString(),
    },
  });
});
