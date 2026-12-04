import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { Logger } from 'nestjs-pino'
import { AppModule } from './app.module.js'
import { configureApp } from './bootstrap.js'
import { loadEnv } from './config/env.js'

async function bootstrap() {
  const env = loadEnv()
  // bodyParser off: Better Auth reads raw bodies; the auth module re-adds parsers for other routes.
  const app = await NestFactory.create(AppModule, { bodyParser: false, bufferLogs: true })
  app.useLogger(app.get(Logger))
  configureApp(app, env)
  await app.listen(env.PORT, '0.0.0.0')
}

bootstrap().catch((err) => {
  console.error(err)
  process.exit(1)
})
