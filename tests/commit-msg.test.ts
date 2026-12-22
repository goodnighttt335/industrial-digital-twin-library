import { describe, expect, it } from 'vitest'
import { validateCommitMessage } from '../tools/check-commit-msg.mjs'

describe('commit-msg 校验', () => {
  it('允许规范的中文 Conventional Commits 与 merge 提交', () => {
    expect(validateCommitMessage('feat(ui): 新增筛选面板').ok).toBe(true)
    expect(validateCommitMessage('fix(viewer): 修复图标居中偏移\n\n补充说明').ok).toBe(true)
    expect(validateCommitMessage('merge: 合并 refactor/engine-core 到 main').ok).toBe(true)
    expect(validateCommitMessage('chore: 清理过期配置').ok).toBe(true)
  })

  it('拦截英文描述、缺少类型或空提交', () => {
    expect(validateCommitMessage('feat(ui): add filter panel').ok).toBe(false)
    expect(validateCommitMessage('随便写点什么').ok).toBe(false)
    expect(validateCommitMessage('   \n').ok).toBe(false)
  })
})
