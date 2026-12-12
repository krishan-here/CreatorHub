import { getMediaSign } from './idea.service';

export async function uploadVideoDirect(id, file, onProgress) {
  // 1. Get signed upload parameters from Express
  const mediaSignResponse = await getMediaSign(id);

  const { signature, timestamp, folder, public_id, cloudName, apiKey } =
    mediaSignResponse;

  const resourceType = file.type.startsWith('video/') ? 'video' : 'image';

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

  const CHUNK_SIZE = 10 * 1024 * 1024;
  const totalSize = file.size;

  const uniqueUploadId = `uqid-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;

  let start = 0;
  let finalResponse = null;

  onProgress?.(0);

  // 2. Upload each chunk
  while (start < totalSize) {
    const end = Math.min(start + CHUNK_SIZE, totalSize);
    const chunk = file.slice(start, end);

    const formData = new FormData();

    formData.append('file', chunk);
    formData.append('api_key', apiKey);
    formData.append('timestamp', timestamp);
    formData.append('signature', signature);
    formData.append('folder', folder);
    formData.append('public_id', public_id);

    // 3. Upload chunk with real-time progress
    finalResponse = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.open('POST', url);

      xhr.setRequestHeader('X-Unique-Upload-Id', uniqueUploadId);
      xhr.setRequestHeader(
        'Content-Range',
        `bytes ${start}-${end - 1}/${totalSize}`,
      );

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;

        const chunkProgress = Math.min(event.loaded / event.total, 1);

        const uploadedBytes = start + chunk.size * chunkProgress;

        const percentage = Math.min(
          Math.round((uploadedBytes / totalSize) * 100),
          100,
        );

        onProgress?.(percentage);
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            reject(new Error('Invalid response from Cloudinary.'));
          }
        } else {
          reject(new Error(`Chunk upload failed: ${xhr.responseText}`));
        }
      };

      xhr.onerror = () => {
        reject(new Error('Network error while uploading video.'));
      };

      xhr.onabort = () => {
        reject(new Error('Video upload was cancelled.'));
      };

      xhr.send(formData);
    });

    start = end;
  }

  // 4. Return uploaded asset information
  return {
    publicId: finalResponse.public_id,
    fileUrl: finalResponse.secure_url,
    type: finalResponse.resource_type === 'video' ? 'VIDEO' : 'THUMBNAIL',
    size: finalResponse.bytes,
    fileName: file.name,
    mimeType: file.type,
  };
}
