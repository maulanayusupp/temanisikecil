import { Global, Module } from '@nestjs/common'
import { ENV, type Env } from '../config/env.js'
import { ClaudeOcrProvider } from './claude.provider.js'
import { FakeOcrProvider } from './fake.provider.js'
import { OCR_PROVIDER } from './ocr.types.js'

@Global()
@Module({
  providers: [
    {
      provide: OCR_PROVIDER,
      inject: [ENV],
      useFactory: (env: Env) => (env.OCR_PROVIDER === 'claude' ? new ClaudeOcrProvider(env.ANTHROPIC_API_KEY!, env.OCR_MODEL) : new FakeOcrProvider()),
    },
  ],
  exports: [OCR_PROVIDER],
})
export class OcrModule {}
