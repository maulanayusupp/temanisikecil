import { z } from 'zod'

/**
 * What the extractor returns for ONE page (docs/backend/06-scan-ocr.md).
 * Boxes are relative to the page image (0..1) so they survive resizing.
 *
 * Two layers:
 *  - ScanPageExtractionSchema: sent to the model as the output format. Kept
 *    simple (no numeric bounds) so it is valid for structured outputs.
 *  - ScanPageResultSchema: the stricter check we run ourselves afterwards.
 */
const box = z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })

const optionKey = z.enum(['a', 'b', 'c', 'd'])

export const ScanPageExtractionSchema = z.object({
  questions: z.array(
    z.object({
      number: z.number().int().describe('Question number printed on the page, or position if none'),
      prompt: z.string().nullable().describe('Question text exactly as printed; null if there is none or it is unreadable'),
      stemImageBoxes: z.array(box).describe('Pictures that belong to the question itself'),
      options: z.array(
        z.object({
          key: optionKey,
          text: z.string().nullable(),
          imageBoxes: z.array(box),
        }),
      ),
      markedAnswer: optionKey.nullable().describe('Option that is visibly marked as the answer (highlight, circle, tick); null if none'),
      answerEvidence: z.enum(['highlight', 'circle', 'tick', 'written', 'none']),
      answerMarkBoxes: z.array(box).describe('Where the answer marks are, so they can be hidden from option pictures'),
      confidence: z.number().describe('0 to 1: how sure the reading of this question is'),
      notes: z.string().nullable().describe('Anything a reviewer should know, e.g. "option c cut off"'),
    }),
  ),
  pageWarnings: z.array(z.string()),
})

export type ScanPageExtraction = z.infer<typeof ScanPageExtractionSchema>

const unit = z.number().min(0).max(1)
const strictBox = z
  .object({ x: unit, y: unit, w: unit.positive(), h: unit.positive() })
  .refine((b) => b.x + b.w <= 1.0001 && b.y + b.h <= 1.0001, 'box outside the page')

export const ScanPageResultSchema = z.object({
  questions: z
    .array(
      z.object({
        number: z.number().int().min(0).max(999),
        prompt: z.string().max(2000).nullable(),
        stemImageBoxes: z.array(strictBox).max(6),
        options: z
          .array(z.object({ key: optionKey, text: z.string().max(500).nullable(), imageBoxes: z.array(strictBox).max(4) }))
          .max(4),
        markedAnswer: optionKey.nullable(),
        answerEvidence: z.enum(['highlight', 'circle', 'tick', 'written', 'none']),
        answerMarkBoxes: z.array(strictBox).max(8),
        confidence: unit,
        notes: z.string().max(500).nullable(),
      }),
    )
    .max(40),
  pageWarnings: z.array(z.string().max(300)).max(20),
})

export type ScanPageResult = z.infer<typeof ScanPageResultSchema>
export type ScanQuestion = ScanPageResult['questions'][number]
export type Box = z.infer<typeof strictBox>
