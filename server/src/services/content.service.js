import cloudinary from '../config/cloudinary.js';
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

// Create Media and all platform Content records in one submission
export const createContentSubmission = async (data) => {
  const { ideaId, media, contents } = data;

  // 1. Verify that the Idea exists
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
  });

  if (!idea) {
    throw new AppError('Idea not found', 404);
  }

  // 2. Verify that the public ID belongs to this Idea
  const expectedPrefix = `${ideaId}_`;

  if (!media.publicId.includes(expectedPrefix)) {
    throw new AppError('Invalid media public ID', 400);
  }

  // 3. Verify the uploaded asset with Cloudinary
  let cloudinaryAsset;

  try {
    cloudinaryAsset = await cloudinary.api.resource(media.publicId, {
      resource_type: 'video',
    });
  } catch (error) {
    if (error.http_code === 404) {
      throw new AppError('Uploaded video not found in Cloudinary', 404);
    }

    throw error;
  }

  if (
    cloudinaryAsset.public_id !== media.publicId ||
    cloudinaryAsset.resource_type !== 'video'
  ) {
    throw new AppError('Invalid Cloudinary video asset', 400);
  }

  // 4. Check the video size (100 MB maximum)
  const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

  if (cloudinaryAsset.bytes > MAX_VIDEO_SIZE) {
    throw new AppError('Video size exceeds the 100 MB limit', 400);
  }

  // 5. Check whether this Idea already has a video
  const existingVideo = await prisma.media.findFirst({
    where: {
      ideaId,
      type: 'VIDEO',
    },
  });

  if (existingVideo) {
    throw new AppError('A video already exists for this idea', 409);
  }

  // 6. Check for existing Content records on selected platforms
  const platforms = contents.map((item) => item.platform);

  const existingContents = await prisma.content.findMany({
    where: {
      ideaId,
      platform: { in: platforms },
    },
    select: { platform: true },
  });

  if (existingContents.length > 0) {
    throw new AppError(
      `Content already exists for: ${existingContents
        .map((item) => item.platform)
        .join(', ')}`,
      409,
    );
  }

  // 7. Create Media and Content records atomically
  try {
    const result = await prisma.$transaction(async (tx) => {
      const createdMedia = await tx.media.create({
        data: {
          ideaId,
          fileUrl: cloudinaryAsset.secure_url,
          publicId: cloudinaryAsset.public_id,
          fileName: cloudinaryAsset.original_filename || 'video',
          mimeType: cloudinaryAsset.format
            ? `video/${cloudinaryAsset.format}`
            : null,
          fileSize: BigInt(cloudinaryAsset.bytes),
          type: 'VIDEO',
        },
      });

      const createdContents = await Promise.all(
        contents.map((item) =>
          tx.content.create({
            data: {
              ideaId,
              platform: item.platform,
              status: item.status,
              title: item.title,
              description: item.description,
              tags: item.tags,
              caption: item.caption,
              hashtags: item.hashtags,
              scheduledAt: item.scheduledAt ? new Date(item.scheduledAt) : null,
            },
          }),
        ),
      );

      return {
        media: createdMedia,
        contents: createdContents,
      };
    });

    return result;
  } catch (error) {
    // 8. Database failed after Cloudinary verification.
    // Attempt to remove the uploaded asset to avoid orphaned files.
    try {
      await cloudinary.uploader.destroy(media.publicId, {
        resource_type: 'video',
        invalidate: true,
      });
    } catch (cleanupError) {
      console.error(
        'Failed to clean up Cloudinary asset:',
        media.publicId,
        cleanupError,
      );
    }

    if (error.code === 'P2002') {
      throw new AppError(
        'Content already exists for one or more selected platforms',
        409,
      );
    }

    throw error;
  }
};

export const getContents = async () => {
  const contents = await prisma.content.findMany({
    include: {
      idea: {
        include: { media: true },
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
  const existing = await prisma.content.findUnique({ where: { id } });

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
  const existing = await prisma.content.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Content not found', 404);
  }

  return await prisma.content.delete({ where: { id } });
};
