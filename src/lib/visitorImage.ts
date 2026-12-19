import { fileToDataUrl } from './content';

export const MAX_VISITOR_IMAGE_SIZE = 2 * 1024 * 1024;

export const readVisitorImage = async (file: File) => {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  const validType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || ['jpg', 'jpeg', 'png', 'webp'].includes(extension);
  if (!validType) throw new Error('Formats acceptés : JPG, JPEG, PNG ou WebP.');
  if (file.size > MAX_VISITOR_IMAGE_SIZE) throw new Error('L’image ne doit pas dépasser 2 Mo.');
  return fileToDataUrl(file);
};
