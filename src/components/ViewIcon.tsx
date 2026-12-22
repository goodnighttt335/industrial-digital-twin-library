import {
  ArrowRight,
  Box,
  ChevronLeft,
  ChevronRight,
  Download,
  Lightbulb,
  Link2,
  Maximize2,
  PanelLeft,
  PanelRightClose,
  RotateCcw,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  share: Link2,
  panel: PanelLeft,
  fold: PanelRightClose,
  next: ChevronRight,
  prev: ChevronLeft,
  reset: RotateCcw,
  full: Maximize2,
  export: Download,
  cube: Box,
  flow: Workflow,
  tip: Lightbulb,
  arrow: ArrowRight,
}

type Props = {
  name:
    | 'share'
    | 'panel'
    | 'fold'
    | 'next'
    | 'prev'
    | 'reset'
    | 'full'
    | 'export'
    | 'cube'
    | 'flow'
    | 'tip'
    | 'arrow'
}

export default function ViewIcon(props: Props) {
  const Icon = icons[props.name]
  return <Icon aria-hidden="true" size={18} strokeWidth={1.75} />
}
