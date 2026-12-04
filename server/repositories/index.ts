// The one place that decides where content comes from. Switching to a database
// means adding server/repositories/db/ and changing this line.
import { jsonPaperRepository } from './json/paper.repository'
import type { PaperRepository } from './types'

export const paperRepository: PaperRepository = jsonPaperRepository
