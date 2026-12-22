import { usePins } from '../stores/pins'
import { useState } from 'react'
type Props = { id: string }
export default function Bookmark(props: Props) {
  const { id } = props
  const pins = usePins()
  const [failed, setFailed] = useState(false)
  return (
    <>
      <button
        data-pin={id}
        aria-pressed={pins.ids.includes(id)}
        aria-label={pins.ids.includes(id) ? '取消收藏' : '收藏'}
        title="保存在本浏览器的收藏夹"
        onClick={(e) => {
          e.stopPropagation()
          setFailed(!pins.toggle(id))
        }}
        className={pins.ids.includes(id) ? 'bookmark saved' : 'bookmark'}
      >
        {failed ? (
          <>未保存</>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
        )}
      </button>
    </>
  )
}
