// =============================================================================
// Validate the whole question bank against the shared Zod schemas
// (shared/schemas). The API parses with the same schemas at runtime, so a file
// that fails here would fail there — better to find out before a deploy.
//
// Run: npm run content:check
// =============================================================================
import { readdir, readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { createJiti } = await import(pathToFileURL(join(root, 'node_modules', 'jiti', 'lib', 'jiti.mjs')).href)
const jiti = createJiti(root, { alias: { '#shared': join(root, 'shared') }, interopDefault: true })
const { CatalogSchema, PaperSchema } = await jiti.import(join(root, 'shared', 'schemas', 'index.ts'))

const generated = join(root, 'content', 'generated')
const problems = []

const catalog = CatalogSchema.safeParse(JSON.parse(await readFile(join(generated, 'catalog.json'), 'utf8')))
if (!catalog.success) problems.push(`catalog.json: ${catalog.error.message}`)

const files = (await readdir(join(generated, 'papers'))).filter((file) => file.endsWith('.json'))
let questions = 0
let playable = 0
for (const file of files) {
	const parsed = PaperSchema.safeParse(JSON.parse(await readFile(join(generated, 'papers', file), 'utf8')))
	if (!parsed.success) {
		problems.push(`papers/${file}: ${parsed.error.message}`)
		continue
	}
	const paper = parsed.data
	if (`${paper.id}.json` !== file) problems.push(`papers/${file}: id "${paper.id}" does not match the file name`)
	const served = paper.questions.filter((q) => q.status === 'ok' && q.answer !== null)
	if (served.length !== paper.playableCount) problems.push(`papers/${file}: playableCount ${paper.playableCount} but ${served.length} servable`)
	for (const q of served) {
		if (!q.options.some((option) => option.key === q.answer)) problems.push(`${q.id}: answer "${q.answer}" matches no option`)
	}
	questions += paper.questions.length
	playable += served.length
}

if (catalog.success) {
	const ids = new Set(files.map((file) => file.replace(/\.json$/, '')))
	for (const entry of catalog.data.papers) if (!ids.has(entry.id)) problems.push(`catalog lists "${entry.id}" but no paper file exists`)
}

if (problems.length) {
	console.error(`✗ ${problems.length} problem(s):\n  ${problems.join('\n  ')}`)
	process.exit(1)
}
console.log(`✓ content OK — ${files.length} papers, ${questions} questions, ${playable} served`)
