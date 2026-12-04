import type { ScanQuestion } from '../scan-result.schema.js'

export const LOW_CONFIDENCE = 0.6

export interface ReviewedQuestion {
  answerKey: 'a' | 'b' | 'c' | 'd' | null
  /** Always 'draft' from a scan; a human promotes it to 'ok'. needs-review = known problem. */
  status: 'draft' | 'needs-review'
  problems: string[]
}

/**
 * Decides the answer key and flags problems for the reviewer.
 * A scan never produces a playable question by itself: the best it can do is
 * a clean draft. Problems keep the question at needs-review until fixed.
 */
export function reviewQuestion(q: ScanQuestion): ReviewedQuestion {
  const problems: string[] = []
  const keys = q.options.map((o) => o.key)

  if (q.options.length < 2) problems.push('fewer than 2 options')
  if (new Set(keys).size !== keys.length) problems.push('duplicate option letters')
  const expected = ['a', 'b', 'c', 'd'].slice(0, keys.length)
  if ([...keys].sort().join('') !== expected.join('')) problems.push(`option letters are not consecutive (${keys.join(',')})`)

  for (const o of q.options) {
    if (!o.text && o.imageBoxes.length === 0) problems.push(`option ${o.key} is empty`)
  }
  if (!q.prompt && q.stemImageBoxes.length === 0) problems.push('question has no text and no picture')
  if (q.confidence < LOW_CONFIDENCE) problems.push(`low confidence (${q.confidence.toFixed(2)})`)

  let answerKey: ReviewedQuestion['answerKey'] = null
  if (q.markedAnswer) {
    if (!keys.includes(q.markedAnswer)) problems.push(`marked answer ${q.markedAnswer} is not one of the options`)
    else if (q.answerEvidence === 'none') problems.push('answer given without a visible mark; please confirm')
    else answerKey = q.markedAnswer
  } else {
    problems.push('no answer marked; choose the key')
  }

  return { answerKey, status: problems.length ? 'needs-review' : 'draft', problems }
}
