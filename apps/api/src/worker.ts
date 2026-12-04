import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { Logger } from 'nestjs-pino'
import { loadEnv } from './config/env.js'
import { WorkerModule } from './worker.module.js'

async function bootstrap() {
  loadEnv()
  const app = await NestFactory.createApplicationContext(WorkerModule, { bufferLogs: true })
  app.useLogger(app.get(Logger))
  app.enableShutdownHooks() // finish the current job on SIGTERM before exiting
}

bootstrap().catch((err) => {
  console.error(err)
  process.exit(1)
})
