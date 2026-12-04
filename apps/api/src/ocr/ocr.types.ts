import type { ScanPageResult } from '../scans/scan-result.schema.js'

export interface ExtractPageInput {
  image: Buffer // normalised page, image/webp
  pageNumber: number
  pageCount: number
  hints?: { subject?: string | null; level?: string | null }
}

export interface ExtractPageOutput {
  result: ScanPageResult
  model: string
  inputTokens: number
  outputTokens: number
  costUsd: number
}

export const OCR_PROVIDER = Symbol('OCR_PROVIDER')

export interface OcrProvider {
  readonly promptVersion: string
  extractPage(input: ExtractPageInput): Promise<ExtractPageOutput>
}

/** Thrown when the page could not be turned into a valid result; the page goes to manual entry. */
export class ExtractionError extends Error {
  constructor(
    message: string,
    readonly retryable: boolean,
  ) {
    super(message)
  }
}
