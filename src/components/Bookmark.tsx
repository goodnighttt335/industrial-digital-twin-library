import { Bookmark as BookmarkIcon } from 'lucide-react'
import { usePins } from '../stores/pins'
import { useState } from 'react'

type Props = { id: string }

export default function Bookmark(props: Props) {
  const { id } = props
  const pins = usePins()
  const [failed, setFailed] = useState(false)
  const saved = pins.ids.includes(id)
  return (
    <button
      data-pin={id}
      aria-pressed={saved}
      aria-label={saved ? '取消收藏' : '收藏'}
      title="保存在本浏览器的收藏夹"
      onClick={(e) => {
        e.stopPropagation()
        setFailed(!pins.toggle(id))
      }}
      className={saved ? 'bookmark saved' : 'bookmark'}
    >
      {failed ? (
        <>未保存</>
      ) : (
        <BookmarkIcon
          aria-hidden="true"
          size={18}
          strokeWidth={1.75}
          fill={saved ? 'currentColor' : 'none'}
        />
      )}
    </button>
  )
}
