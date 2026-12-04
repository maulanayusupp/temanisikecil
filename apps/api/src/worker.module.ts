import { Module } from '@nestjs/common'
import { coreImports } from './app.module.js'
import { OcrModule } from './ocr/ocr.module.js'
import { ScansWorkerModule } from './scans/scans-worker.module.js'

/** The worker process: queue consumers only, no HTTP server. */
@Module({ imports: [...coreImports, OcrModule, ScansWorkerModule] })
export class WorkerModule {}
