import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common'
import { ENV, type Env } from '../config/env.js'
import { createDatabase, type Database } from './client.js'

export const DB = Symbol('DB')
export const InjectDb = () => Inject(DB)

@Global()
@Module({
  providers: [
    {
      provide: DB,
      inject: [ENV],
      useFactory: (env: Env) => createDatabase(env.DATABASE_URL, env.DATABASE_POOL_MAX),
    },
  ],
  exports: [DB],
})
export class DbModule implements OnApplicationShutdown {
  constructor(@InjectDb() private readonly db: Database) {}

  async onApplicationShutdown() {
    await this.db.$client.end()
  }
}
