import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const CONVENTIONAL_RE =
  /^(?:(feat|fix|refactor|docs|chore|test|ci|build|perf|style)(?:\(([a-z0-9._/-]+)\))?|merge):\s+(.+)$/
const CJK_RE = /[\u4e00-\u9fff]/

export function validateCommitMessage(raw) {
  const firstLine = raw.split(/\r?\n/, 1)[0].trim()
  if (!firstLine) return { ok: false, reason: '提交说明不能为空。' }
  if (firstLine.startsWith('Revert ') || firstLine.startsWith('Merge ')) {
    return { ok: true, line: firstLine }
  }
  const match = firstLine.match(CONVENTIONAL_RE)
  if (!match) {
    return {
      ok: false,
      reason:
        '请使用 `<type>(<scope>): <简明中文描述>` 格式（允许 type：feat/fix/refactor/docs/chore/test/ci/build/perf/style 或 merge）。',
    }
  }
  const desc = match[3]
  if (!CJK_RE.test(desc)) {
    return {
      ok: false,
      reason: '提交描述必须包含简体中文，例如：feat(ui): 新增筛选面板。',
    }
  }
  return { ok: true, line: firstLine }
}

const isCli =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isCli) {
  const file = process.argv[2]
  if (!file) {
    console.error('缺少 commit message 文件路径参数。')
    process.exit(1)
  }
  const result = validateCommitMessage(readFileSync(file, 'utf8'))
  if (!result.ok) {
    console.error(`提交被拦截：${result.reason}`)
    process.exit(1)
  }
}
