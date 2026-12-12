import {
  createContent as createContentService,
  createContentSubmission as createContentSubmissionService,
  deleteContent as deleteContentService,
  getContents as getContentsService,
  updateContent as updateContentService,
} from '../services/content.service.js';

import asyncHandler from '../utils/asyncHandler.js';

function getVideoThumbnail(videoUrl, { second = 'auto', width = 640 } = {}) {
  // 1. Insert transformation parameters after '/video/upload/'
  //    so_auto picks an interesting frame; w_640 resizes; q_auto/f_auto optimizes format
  const transformed = videoUrl.replace(
    '/video/upload/',
    `/video/upload/so_${second},w_${width},c_limit,q_auto,f_auto/`,
  );

  // 2. Replace the video extension (.mp4, .mov, .webm, etc.) with .jpg
  return transformed.replace(/\.[^/.]+$/, '.jpg');
}

export const postContent = asyncHandler(async (req, res) => {
  const content = await createContentService(req.body);

  res.status(201).json({
    success: true,
    message: 'Content created successfully',
    data: content,
  });
});

export const getContents = asyncHandler(async (req, res) => {
  const contents = await getContentsService();
  const data = contents.map((item) => ({
    ...item,
    idea: {
      title: item.idea.title,
    },
    media: {
      thumbnailUrl: getVideoThumbnail(
        item.idea.media.find((media) => media.type === 'VIDEO').fileUrl,
      ),
      videoUrl:
        item.idea.media.find((media) => media.type === 'VIDEO').fileUrl || null,
    },
  }));
  res.status(200).json({
    success: true,
    data: data,
  });
});

export const patchContent = asyncHandler(async (req, res) => {
  const content = await updateContentService(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Content updated successfully',
    data: content,
  });
});

export const removeContent = asyncHandler(async (req, res) => {
  await deleteContentService(req.params.id);

  res.status(200).json({
    success: true,
    message: ' content deleted successfully',
  });
});

export const postContentSubmission = asyncHandler(async (req, res) => {
  const result = await createContentSubmissionService(req.body);

  res.status(201).json({
    success: true,
    message: 'Content submission created successfully',
    data: {
      ...result,
      media: {
        ...result.media,
        fileSize: result.media.fileSize?.toString() ?? null,
      },
    },
  });
});
