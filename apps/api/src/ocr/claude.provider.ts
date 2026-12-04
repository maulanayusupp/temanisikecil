import Anthropic from '@anthropic-ai/sdk'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { Logger } from '@nestjs/common'
import { ScanPageExtractionSchema, ScanPageResultSchema } from '../scans/scan-result.schema.js'
import { type ExtractPageInput, type ExtractPageOutput, ExtractionError, type OcrProvider } from './ocr.types.js'
import { costUsd } from './pricing.js'
import { PROMPT_VERSION, SYSTEM_PROMPT, userPrompt } from './prompt.js'

/**
 * Page extraction with Claude vision + structured outputs.
 * - The output format is the Zod schema, so the reply is JSON in our shape.
 * - Server-side fallbacks are on: if the model declines a page, the API
 *   retries it on a fallback model inside the same call.
 * - The SDK already retries 429/5xx/timeouts (maxRetries); we do not loop.
 */
export class ClaudeOcrProvider implements OcrProvider {
  readonly promptVersion = PROMPT_VERSION
  private readonly logger = new Logger(ClaudeOcrProvider.name)
  private readonly client: Anthropic

  constructor(
    apiKey: string,
    private readonly model: string,
  ) {
    this.client = new Anthropic({ apiKey, maxRetries: 3, timeout: 120_000 })
  }

  async extractPage(input: ExtractPageInput): Promise<ExtractPageOutput> {
    let response
    try {
      response = await this.client.beta.messages.parse({
        model: this.model,
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: SYSTEM_PROMPT,
        output_config: { effort: 'medium', format: betaZodOutputFormat(ScanPageExtractionSchema) },
        messages: [
          {
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: 'image/webp', data: input.image.toString('base64') } },
              { type: 'text', text: userPrompt(input.pageNumber, input.pageCount, input.hints) },
            ],
          },
        ],
      })
    } catch (err) {
      if (err instanceof Anthropic.BadRequestError) throw new ExtractionError(`request rejected: ${err.message}`, false)
      if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
        throw new ExtractionError('OCR credentials are invalid', false)
      }
      if (err instanceof Anthropic.RateLimitError) throw new ExtractionError('OCR rate limited', true)
      if (err instanceof Anthropic.APIError) throw new ExtractionError(`OCR API error ${err.status}`, true)
      throw new ExtractionError(`OCR call failed: ${(err as Error).message}`, true)
    }

    const usage = response.usage
    const base = {
      model: response.model,
      inputTokens: usage.input_tokens,
      outputTokens: usage.output_tokens,
      costUsd: costUsd(response.model, usage.input_tokens, usage.output_tokens),
    }

    if (response.stop_reason === 'refusal') throw new ExtractionError('the model declined this page', false)
    if (response.stop_reason === 'max_tokens') throw new ExtractionError('page has too much content for one reply', false)
    if (!response.parsed_output) throw new ExtractionError('reply was not valid JSON', true)

    const strict = ScanPageResultSchema.safeParse(response.parsed_output)
    if (!strict.success) {
      this.logger.warn(`page ${input.pageNumber}: result failed strict validation: ${strict.error.issues[0]?.message}`)
      throw new ExtractionError('reply did not pass validation', true)
    }
    return { result: strict.data, ...base }
  }
}
