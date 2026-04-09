import { Readable } from 'stream';
import cloudinary from '../config/cloudinary';
import { AppError } from '../utils/AppError';

const ALLOWED_MIMETYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const imageService = {
  validate(file: Express.Multer.File) {
    if (!ALLOWED_MIMETYPES.includes(file.mimetype)) {
      throw new AppError(422, 'Tipo de arquivo inválido. Apenas JPG, PNG e WebP são aceitos.');
    }
    if (file.size > MAX_SIZE_BYTES) {
      throw new AppError(422, 'Arquivo muito grande. Tamanho máximo: 5MB.');
    }
  },

  upload(buffer: Buffer, folder = 'pegada_products'): Promise<{ url: string; publicId: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          allowed_formats: ['jpg', 'png', 'webp'],
          transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        },
        (error, result) => {
          if (error || !result) return reject(new AppError(500, 'Falha no upload da imagem'));
          resolve({ url: result.secure_url, publicId: result.public_id });
        },
      );
      Readable.from(buffer).pipe(uploadStream);
    });
  },

  async delete(publicId: string) {
    await cloudinary.uploader.destroy(publicId);
  },
};