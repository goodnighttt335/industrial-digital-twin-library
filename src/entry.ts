import { createElement, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
const pages = import.meta.glob<{ default: ComponentType }>('./pages/*.tsx')
const load = pages['./pages/' + document.body.dataset.page + '.tsx']
if (!load) throw new Error('Unknown page')
load()
  .then(({ default: Page }) => {
    const root = createRoot(document.body)
    root.render(createElement(Page))
    window.addEventListener('pagehide', (event) => {
      if (!event.persisted) root.unmount()
    })
  })
  .catch((error) => {
    console.error(error)
    document.body.textContent = '页面加载失败，请检查静态资源后刷新。'
  })
