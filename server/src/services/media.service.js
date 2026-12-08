import { unlink } from 'fs/promises';
import path from 'path';
import prisma from '../db/prisma.js';
import AppError from '../utils/AppError.js';

export const createMedia = async (ideaId, file, type) => {
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
  });

  if (!idea) {
    throw new AppError('Idea not found', 404);
  }

  if (type == 'VIDEO') {
    const existingVideo = await prisma.media.findFirst({
      where: {
        ideaId,
        type: 'VIDEO',
      },
    });

    if (existingVideo) {
      throw new AppError('A video already exists for this idea', 409);
    }
  }

  return await prisma.media.create({
    data: {
      ideaId: ideaId,
      fileUrl: `/uploads/${file.filename}`,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSize: BigInt(file.size),
      type,
    },
  });
};

export const getMediaByIdeaId = async (ideaId) => {
  return await prisma.media.findMany({
    where: { ideaId },
    orderBy: {
      createdAt: 'desc',
    },
  });
};

export const getMediaById = async (id) => {
  return await prisma.media.findUnique({
    where: { id },
  });
};

export const deleteMedia = async (id) => {
  const media = await prisma.media.findUnique({
    where: { id },
  });

  if (!media) {
    throw new AppError('Media not found', 404);
  }

  const filePath = path.resolve(
    process.cwd(),
    media.fileUrl.replace(/^\/uploads\//, 'uploads/'),
  );

  // Delete database record first.
  await prisma.media.delete({
    where: { id },
  });

  // Then remove the physical file.
  await unlink(filePath).catch((error) => {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  });

  return media;
};
