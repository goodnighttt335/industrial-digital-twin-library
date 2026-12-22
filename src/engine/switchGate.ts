/**
 * 并发切换竞态闸门：只允许最后一次异步加载提交，旧任务自动作废并自行释放。
 * 借鉴自 `12_智慧汽车总装车间/scripts/factory-twin/src/core/switchGate.ts`。
 */
export class SwitchGate {
  private generation = 0
  private controller: AbortController | null = null

  begin() {
    this.controller?.abort()
    const controller = new AbortController()
    this.controller = controller
    const generation = ++this.generation
    return {
      signal: controller.signal,
      current: () => generation === this.generation && !controller.signal.aborted,
    }
  }

  cancel() {
    this.generation++
    this.controller?.abort()
    this.controller = null
  }
}
