import { BullModule } from '@nestjs/bullmq'
import { Module } from '@nestjs/common'
import { ScanPipeline } from './scan-pipeline.service.js'
import { ScansProcessor } from './scans.processor.js'
import { SCAN_QUEUE } from './scans.constants.js'

/** Worker side (worker process): the pipeline and the queue consumer. */
@Module({
  imports: [BullModule.registerQueue({ name: SCAN_QUEUE })],
  providers: [ScanPipeline, ScansProcessor],
  exports: [ScanPipeline],
})
export class ScansWorkerModule {}
