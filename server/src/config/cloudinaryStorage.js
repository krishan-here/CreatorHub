import { randomUUID } from 'crypto';
import cloudinary from './cloudinary.js';

const storage = {
  _handleFile(req, file, cb) {
    const resourceType = file.mimetype.startsWith('video/') ? 'video' : 'image';

    const publicId = randomUUID();

    let completed = false;
    let uploadStream;

    const finish = (error, result) => {
      if (completed) return;
      completed = true;

      if (error) {
        return cb(error);
      }

      cb(null, {
        filename: result.public_id,
        path: result.secure_url,
        public_id: result.public_id,
        resource_type: result.resource_type,
        size: result.bytes,
      });
    };

    const handleError = (error) => {
      if (completed) return;

      file.stream.unpipe(uploadStream);

      if (uploadStream && !uploadStream.destroyed) {
        uploadStream.destroy();
      }

      finish(error);
    };

    uploadStream = cloudinary.uploader.upload_chunked_stream(
      {
        folder: 'creatorhub/media',
        public_id: publicId,
        resource_type: resourceType,
        chunk_size: 20 * 1024 * 1024,
        timeout: 120000,
      },
      (error, result) => {
        if (error) {
          return handleError(error);
        }

        finish(null, result);
      },
    );

    file.stream.on('error', handleError);
    uploadStream.on('error', handleError);

    file.stream.pipe(uploadStream);
  },

  _removeFile(req, file, cb) {
    if (!file.public_id) {
      return cb(null);
    }

    cloudinary.uploader
      .destroy(file.public_id, {
        resource_type: file.resource_type,
      })
      .then(() => cb(null))
      .catch(cb);
  },
};

export default storage;
