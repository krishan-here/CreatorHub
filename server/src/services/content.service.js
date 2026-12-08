import prisma from '../db/prisma.js';
import AppError from '../utils/AppError.js';

export const createContent = async (data) => {
  const { ideaId } = data;
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
  });

  if (!idea) {
    throw new AppError('Idea not found', 404);
  }

  const existing = await prisma.content.findUnique({
    where: {
      ideaId_platform: {
        ideaId,
        platform: data.platform,
      },
    },
  });

  if (existing) {
    throw new AppError('Content already exists for this platform', 409);
  }

  return await prisma.content.create({
    data: {
      ...data,
      scheduledAt: data.scheduledAt
        ? new Date(data.scheduledAt)
        : data.scheduledAt,
      ideaId,
    },
  });
};

export const getContents = async () => {
  const contents = await prisma.content.findMany({
    include: {
      idea: {
        include: {
          media: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
  const data = contents.map((item) => ({
    ...item,
    idea: {
      ...item.idea,
      media: item.idea.media.map((media) => ({
        ...media,
        fileSize: media.fileSize?.toString() ?? null,
      })),
    },
  }));
  return data;
};

export const updateContent = async (id, data) => {
  const existing = await prisma.content.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Content not found', 404);
  }

  return await prisma.content.update({
    where: { id },
    data: {
      ...data,
      scheduledAt:
        data.scheduledAt === undefined
          ? undefined
          : data.scheduledAt === null
            ? null
            : new Date(data.scheduledAt),
    },
  });
};

export const deleteContent = async (id) => {
  const existing = await prisma.content.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new AppError('Content not found', 404);
  }

  return await prisma.content.delete({
    where: { id },
  });
};
