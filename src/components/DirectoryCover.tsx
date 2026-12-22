import { useState, useSyncExternalStore } from 'react'

const compact = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(max-width: 768px)')
  : null

function subscribe(notify: () => void) {
  compact?.addEventListener('change', notify)
  return () => compact?.removeEventListener('change', notify)
}

export default function DirectoryCover({ src, className, variant = 'thumbs', alt = '', featured = false }: {
  src: string
  className?: string
  variant?: 'thumbs' | 'cards'
  alt?: string
  featured?: boolean
}) {
  const mobile = useSyncExternalStore(subscribe, () => compact?.matches ?? false, () => false)
  const thumb = 'process/' + variant + '/' + src.replace('process/stations/', '')
  const [failed, setFailed] = useState<string[]>([])
  const url = mobile && !failed.includes(thumb) ? thumb : src
  const [loaded, setLoaded] = useState('')
  return (
    <img
      className={className}
      src={failed.includes(url) ? 'favicon.svg' : url}
      style={loaded === url ? undefined : {
        aspectRatio: '432 / 330',
        objectFit: 'contain',
        background: 'center / 28% no-repeat url("favicon.svg")',
        opacity: 0.45,
      }}
      onLoad={() => setLoaded(url)}
      alt={alt}
      decoding="async"
      loading={featured ? 'eager' : 'lazy'}
      fetchPriority={featured ? 'high' : 'auto'}
      onError={() => setFailed(previous => [...previous, url])}
    />
  )
}
