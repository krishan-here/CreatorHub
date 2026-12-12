import cloudinary from '../config/cloudinary.js';
import prisma from '../db/prisma.js';
import AppError from '../utils/AppError.js';

export const createMedia = async (ideaId, data) => {
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
  });

  if (!idea) {
    throw new AppError('Idea not found', 404);
  }

  if (data.type === 'VIDEO') {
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
      ideaId,
      fileUrl: data.fileUrl,
      publicId: data.publicId,
      fileName: data.fileName,
      mimeType: data.mimeType,
      fileSize: data.size,
      type: data.type,
    },
  });
};

export const getMediaByIdeaId = async (ideaId) => {
  return await prisma.media.findMany({
    where: { ideaId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getMediaById = async (id) => {
  return await prisma.media.findUnique({
    where: { id },
  });
};

export const deleteMediaByIdeaId = async (ideaId) => {
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    include: { media: true },
  });

  if (!idea) {
    throw new AppError('Idea not found', 404);
  }

  for (const media of idea.media) {
    // Delete the Cloudinary asset if it has a public ID.
    if (media.publicId) {
      const resourceType = media.mimeType?.startsWith('video/')
        ? 'video'
        : 'image';

      await cloudinary.uploader.destroy(media.publicId, {
        resource_type: resourceType,
      });
    }

    await prisma.media.delete({
      where: { id: media.id },
    });
  }
};
