import { BullModule } from '@nestjs/bullmq'
import { Module } from '@nestjs/common'
import { ScansController } from './scans.controller.js'
import { ScansService } from './scans.service.js'
import { SCAN_QUEUE } from './scans.constants.js'

/** HTTP side (API process): upload, status, retry, discard. */
@Module({
  imports: [BullModule.registerQueue({ name: SCAN_QUEUE })],
  controllers: [ScansController],
  providers: [ScansService],
  exports: [ScansService],
})
export class ScansModule {}
