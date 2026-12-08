import prisma from '../db/prisma.js';
import { deleteFile } from '../utils/deleteFile.js';

export const createIdea = async (data) => {
  return await prisma.idea.create({
    data,
  });
};

export const getAllIdea = async () => {
  return await prisma.idea.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });
};

export const getIdeaById = async (id) => {
  return await prisma.idea.findUnique({
    where: { id },
    include: {
      media: true,
      platformIdeas: true,
    },
  });
};

export const updateIdea = async (id, data) => {
  return await prisma.idea.update({
    where: { id },
    data,
  });
};

export const deleteIdea = async (id) => {
  const idea = await prisma.idea.findUnique({
    where: { id },
    include: {
      media: true,
    },
  });

  await prisma.idea.delete({
    where: { id },
  });

  // Delete the actual files from local storage.
  for (const media of idea.media) {
    await deleteFile(media.fileUrl);
  }
};
