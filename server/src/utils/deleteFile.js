import fs from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.resolve('uploads');

export const deleteFile = async (fileUrl) => {
  if (!fileUrl) return;

  // Convert the stored URL into a local file path.
  const fileName = path.basename(fileUrl);
  const filePath = path.join(UPLOAD_DIR, fileName);

  try {
    await fs.unlink(filePath);
    console.log(`Deleted file: ${fileName}`);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
};
