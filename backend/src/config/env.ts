import { z } from 'zod'

const envSchema = z.object({
    NODE_ENV: z
        .enum(['development', 'production', 'test'])
        .default('development'),
    PORT: z.coerce.number().default(3001),
    DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

    JWT_ACCESS_SECRET: z
        .string()
        .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_REFRESH_SECRET: z
        .string()
        .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
    JWT_ACCESS_EXPIRES: z.string().default('15m'),
    JWT_REFRESH_EXPIRES: z.string().default('7d'),

    FRONTEND_ORIGIN: z.string().url().default('http://localhost'),

    CLOUDINARY_CLOUD_NAME: z
        .string()
        .min(1, 'CLOUDINARY_CLOUD_NAME is required'),
    CLOUDINARY_API_KEY: z.string().default('placeholder'),
    CLOUDINARY_API_SECRET: z.string().default('placeholder'),
    CLOUDINARY_UPLOAD_PRESET: z.string().default('pegada_products'),

    MP_ACCESS_TOKEN: z.string().default('placeholder'),
    MP_WEBHOOK_SECRET: z.string().default('placeholder'),
    MP_NOTIFICATION_URL: z
        .string()
        .default('http://localhost:3000/api/webhooks/mercadopago'),

    CSRF_SECRET: z.string().default('pegada-country-csrf-secret-2024-xyzabc'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
    console.error('❌ Invalid environment variables:')
    parsed.error.issues.forEach((issue) => {
        console.error(`  ${issue.path.join('.')}: ${issue.message}`)
    })
    process.exit(1)
}

export const config = parsed.data
export type Config = typeof config
