import type { ScanPageResult } from '../scans/scan-result.schema.js'
import type { ExtractPageInput, ExtractPageOutput, OcrProvider } from './ocr.types.js'

/**
 * Deterministic extractor for development and tests (no network, no cost).
 * Returns two questions per page: one clean, one that needs review.
 */
export class FakeOcrProvider implements OcrProvider {
  readonly promptVersion = 'fake-v1'

  async extractPage(input: ExtractPageInput): Promise<ExtractPageOutput> {
    const n = (input.pageNumber - 1) * 2
    const result: ScanPageResult = {
      questions: [
        {
          number: n + 1,
          prompt: 'Berapa jumlah apel?',
          stemImageBoxes: [{ x: 0.1, y: 0.1, w: 0.4, h: 0.2 }],
          options: [
            { key: 'a', text: '2', imageBoxes: [] },
            { key: 'b', text: '3', imageBoxes: [] },
            { key: 'c', text: '4', imageBoxes: [] },
          ],
          markedAnswer: 'b',
          answerEvidence: 'circle',
          answerMarkBoxes: [{ x: 0.3, y: 0.35, w: 0.05, h: 0.05 }],
          confidence: 0.95,
          notes: null,
        },
        {
          number: n + 2,
          prompt: 'Mana yang lebih besar?',
          stemImageBoxes: [],
          options: [
            { key: 'a', text: null, imageBoxes: [{ x: 0.1, y: 0.6, w: 0.25, h: 0.2 }] },
            { key: 'b', text: null, imageBoxes: [{ x: 0.5, y: 0.6, w: 0.25, h: 0.2 }] },
          ],
          markedAnswer: null,
          answerEvidence: 'none',
          answerMarkBoxes: [],
          confidence: 0.8,
          notes: null,
        },
      ],
      pageWarnings: [],
    }
    return { result, model: 'fake', inputTokens: 0, outputTokens: 0, costUsd: 0 }
  }
}
