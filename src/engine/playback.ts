/** Controls a single station within a continuous line timeline. */
export class Playback {
  position = 0
  running = true
  private resume = false
  private exploded = false

  scrub(value: number) {
    this.running = false
    // The integer at the far end belongs to the next station.
    this.position = Math.min(0.99999, Math.max(0, value))
  }

  explode(open: boolean) {
    if (this.exploded === open) return
    this.exploded = open
    if (open) {
      this.resume = this.running
      this.running = false
    } else this.running = this.resume
  }

  advance(deltaMs: number, speed: number) {
    if (this.running) {
      const elapsed = Math.min(200, Math.max(0, deltaMs))
      this.position = (this.position + (elapsed * speed) / 5000) % 1
    }
    return this.position
  }
}
