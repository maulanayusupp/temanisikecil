import { HttpStatus, type PipeTransform } from '@nestjs/common'
import type { z } from 'zod'
import { ApiError } from './errors.js'

/**
 * Validates and parses a request part with a Zod schema:
 *   @Body(new ZodPipe(CreateThingSchema)) body: CreateThing
 * Unknown keys are stripped by z.object() by default.
 */
export class ZodPipe<S extends z.ZodType> implements PipeTransform<unknown, z.output<S>> {
  constructor(private readonly schema: S) {}

  transform(value: unknown): z.output<S> {
    const parsed = this.schema.safeParse(value)
    if (!parsed.success) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        'VALIDATION_FAILED',
        'Invalid request',
        parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      )
    }
    return parsed.data
  }
}
