import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import HeaderBar from '../src/components/HeaderBar'
import { resolve } from '../src/router'

test('equipment navigation preserves the process return link', () => {
  const html = renderToStaticMarkup(
    createElement(HeaderBar, { section: 'equipment', processLink: 'library.html#22a/batch/3' }),
  )
  expect(html).toContain('href="library.html#22a/batch/3"')
  expect(html).toContain('href="#equipment" class="current"')
  expect(html.match(/class="current"/g)).toHaveLength(1)
})

test('legacy equipment and batch links remain distinct', () => {
  expect(resolve('#machine/r-201')).toEqual({ name: 'machine', params: { key: 'r-201' } })
  expect(resolve('#22a/batch/3')).toEqual({
    name: 'process',
    params: { routeId: '22a', mode: 'batch', step: '3' },
  })
  expect(resolve('#unknown/path')).toHaveProperty('name', 'unknown')
})
