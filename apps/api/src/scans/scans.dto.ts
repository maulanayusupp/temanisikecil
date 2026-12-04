import { z } from 'zod'

const subject = z.enum(['matematika', 'sains', 'bahasa', 'umum'])
const level = z.enum(['paud', 'tk-a', 'tk-b'])

/** Text fields sent next to the files in the multipart form. */
export const CreateScanSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  subject: subject.optional(),
  level: level.optional(),
})
export type CreateScanInput = z.infer<typeof CreateScanSchema>

export const IdempotencyKeySchema = z
  .string()
  .trim()
  .min(8)
  .max(100)
  .regex(/^[A-Za-z0-9_-]+$/)
  .optional()

export const ScanIdSchema = z.uuid()
