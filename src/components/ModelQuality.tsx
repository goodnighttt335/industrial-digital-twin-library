import { useQuality } from '../stores/quality'

export default function ModelQuality() {
  const { mode, choose } = useQuality()
  return (
    <div className="modelQuality" role="group" aria-label="模型精度">
      <button type="button" aria-pressed={mode === 'smooth'} title="原始模型，适合整线浏览"
        onClick={() => choose('smooth')}>流畅</button>
      <button type="button" aria-pressed={mode === 'fine'} title="增强机构细节，适合放大观察"
        onClick={() => choose('fine')}>精细</button>
    </div>
  )
}
