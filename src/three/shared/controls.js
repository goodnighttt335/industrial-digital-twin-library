/**
 * 统一全站 Three.js OrbitControls 平移与移动端触控配置：
 * - 桌面端：左键旋转、右键 / Shift+左键 / 中键平移、滚轮缩放
 * - 移动端：单指旋转、双指捏合缩放 + 双指拖动平移
 */
export function enablePanAndTouch(T, ctrl, { maxPanRadius = null } = {}) {
  ctrl.enablePan = true
  ctrl.screenSpacePanning = true
  ctrl.touches = {
    ONE: T.TOUCH.ROTATE,
    TWO: T.TOUCH.DOLLY_PAN,
  }
  if (maxPanRadius != null) {
    ctrl.addEventListener('change', () => {
      const len = ctrl.target.length()
      if (len > maxPanRadius) {
        ctrl.target.setLength(maxPanRadius)
      }
    })
  }
  return ctrl
}
