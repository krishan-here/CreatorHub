import {
  createContent as createContentService,
  deleteContent as deleteContentService,
  getContents as getContentsService,
  updateContent as updateContentService,
} from '../services/content.service.js';

import asyncHandler from '../utils/asyncHandler.js';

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
