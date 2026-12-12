import {
  createIdea as createIdeaService,
  deleteIdea as deleteIdeaService,
  getAllIdea as getAllIdeaService,
  getIdeaById as getIdeaByIdService,
  updateIdea as updateIdeaService,
} from '../services/idea.service.js';
import { deleteMediaByIdeaId } from '../services/media.service.js';

import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const postIdea = asyncHandler(async (req, res) => {
  const Idea = await createIdeaService(req.body);

  res.status(201).json({
    success: true,
    message: 'Idea created successfully',
    data: Idea,
  });
});

export const getIdea = asyncHandler(async (req, res) => {
  const Idea = await getAllIdeaService();

  res.status(200).json({
    success: true,
    data: Idea,
  });
});

export const getSingleIdea = asyncHandler(async (req, res) => {
  const Idea = await getIdeaByIdService(req.params.id);

  if (!Idea) {
    throw new AppError('Idea not found', 404);
  }

  res.status(200).json({
    success: true,
    data: Idea,
  });
});

export const patchIdea = asyncHandler(async (req, res) => {
  const Idea = await updateIdeaService(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Idea updated successfully',
    data: Idea,
  });
});

export const removeIdea = asyncHandler(async (req, res) => {
  await deleteMediaByIdeaId(req.params.id); // Delete associated media first
  await deleteIdeaService(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Idea deleted successfully',
  });
});
