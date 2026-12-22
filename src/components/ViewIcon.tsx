const icons = {
  share: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  panel: 'M3 5h18v14H3z M14 5v14',
  fold: 'M6 5l7 7-7 7 M18 5v14',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  reset: 'M3 11a9 9 0 1 1 2 7 M3 4v7h7 M12 9v6 M9 12h6',
  full: 'M8 4H4v4m12-4h4v4m0 8v4h-4m-8 0H4v-4',
  export: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  cube: 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
  flow: 'M4 5h6v5H4zM14 14h6v5h-6zM10 7.5h7V14M14 11l3 3 3-3',
  tip: 'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
}

type Props = { name: keyof typeof icons }
export default function ViewIcon(props: Props) {
  const { name } = props
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={icons[name]} />
      </svg>
    </>
  )
}
