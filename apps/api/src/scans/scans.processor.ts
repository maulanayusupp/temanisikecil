import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq'
import { Logger, type OnApplicationBootstrap } from '@nestjs/common'
import type { Job, Queue } from 'bullmq'
import { ScanPipeline } from './scan-pipeline.service.js'
import { JOB_PROCESS, JOB_SWEEP, SCAN_QUEUE } from './scans.constants.js'

/**
 * Runs only in the worker process (src/worker.ts). Concurrency is kept low:
 * each job holds page images in memory and calls the OCR API.
 */
@Processor(SCAN_QUEUE, { concurrency: 2, lockDuration: 5 * 60_000 })
export class ScansProcessor extends WorkerHost implements OnApplicationBootstrap {
  private readonly logger = new Logger(ScansProcessor.name)

  constructor(
    private readonly pipeline: ScanPipeline,
    @InjectQueue(SCAN_QUEUE) private readonly queue: Queue,
  ) {
    super()
  }

  async onApplicationBootstrap() {
    // Repeating housekeeping job; upsert keeps a single schedule across restarts.
    await this.queue.upsertJobScheduler('sweep-every-10-min', { every: 10 * 60_000 }, { name: JOB_SWEEP })
  }

  async process(job: Job<{ scanJobId?: string }>) {
    if (job.name === JOB_SWEEP) {
      const { requeue, purged } = await this.pipeline.sweep()
      for (const id of requeue) {
        await this.queue.add(JOB_PROCESS, { scanJobId: id }, { jobId: `scan-${id}`, attempts: 3, backoff: { type: 'exponential', delay: 30_000 } })
      }
      return { requeued: requeue.length, purged }
    }
    if (job.name === JOB_PROCESS && job.data.scanJobId) return this.pipeline.run(job.data.scanJobId)
    this.logger.warn(`unknown job ${job.name}`)
    return null
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<{ scanJobId?: string }> | undefined, err: Error) {
    if (!job?.data.scanJobId) return
    const final = job.attemptsMade >= (job.opts.attempts ?? 1)
    this.logger.error(`scan ${job.data.scanJobId} attempt ${job.attemptsMade} failed: ${err.message}`)
    if (final) await this.pipeline.markFailed(job.data.scanJobId, err.message)
  }
}
