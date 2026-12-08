import { unlink } from 'fs/promises';

import {
  createMedia as createMediaService,
  deleteMedia as deleteMediaService,
  getMediaByIdeaId as getMediaByIdeaIdService,
  getMediaById as getMediaByIdService,
} from '../services/media.service.js';
import { uploadMediaSchema } from '../validators/media.validator.js';

import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const postMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please select a file', 400);
  }

  const validation = uploadMediaSchema.safeParse(req.body);

  if (!validation.success) {
    await unlink(req.file.path).catch(() => {});

    throw new AppError('Invalid media type', 400);
  }

  let media;

  try {
    media = await createMediaService(
      req.params.ideaId,
      req.file,
      validation.data.type,
    );
  } catch (error) {
    // Remove the uploaded file if database creation fails.
    await unlink(req.file.path).catch(() => {});
    throw error;
  }

  res.status(201).json({
    success: true,
    message: 'Media uploaded successfully',
    data: {
      ...media,
      fileSize: media.fileSize.toString(),
    },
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

export const removeMedia = asyncHandler(async (req, res) => {
  const media = await getMediaByIdService(req.params.mediaId);

  if (!media || media.ideaId !== req.params.ideaId) {
    throw new AppError('Media not found', 404);
  }

  await deleteMediaService(req.params.mediaId);

  res.status(200).json({
    success: true,
    message: 'Media deleted successfully',
  });
});
