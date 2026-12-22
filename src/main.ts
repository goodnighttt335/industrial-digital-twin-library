import type { ComponentProps } from 'react'
import RouteSheet from './components/RouteSheet'
import IndustryDirectory from './components/IndustryDirectory'
import ProcessStage from './components/ProcessStage'
import CatalogLayout from './components/CatalogLayout'
import BatchTrace from './components/BatchTrace'
import Ledger from './components/Ledger'
import IndustryTree from './components/IndustryTree'
import TrainingCatalog from './components/TrainingCatalog'
import Favorites from './components/Favorites'
import ProcessDetail from './components/ProcessDetail'
import { mount } from './viewSlots'
export { dispose } from './viewSlots'
import HeaderBar from './components/HeaderBar'
import EquipmentCatalog from './components/EquipmentCatalog'
import ProcessHeader from './components/ProcessHeader'
import Viewer from './components/Viewer'
import { stationView } from './domain/catalog'
import { readPins } from './stores/pins'

export function header(host: Element, section: string, processLink: string) {
  mount('header', host, HeaderBar, { section, processLink })
}
export function catalog(host: Element, props: ComponentProps<typeof EquipmentCatalog>) {
  mount('catalog', host, EquipmentCatalog, props)
}
export function processHeader(host: Element, props: ComponentProps<typeof ProcessHeader>) {
  mount('process', host, ProcessHeader, props)
}
export function viewer(host: Element, props: ComponentProps<typeof Viewer>) {
  mount('viewer', host, Viewer, props)
}
export { stationView, readPins }
export function training(host: Element, props: ComponentProps<typeof TrainingCatalog>) {
  mount('catalog', host, TrainingCatalog, props)
}

export { connectStation } from './engine/connectStation'
export { equipmentLocation, sectionHash } from './domain/navigation'
export { createRegistry, linksFor } from './domain/registry'

export function detail(host: Element, props: ComponentProps<typeof ProcessDetail>) {
  mount('detail', host, ProcessDetail, props)
}

export function favorites(host: Element, props: ComponentProps<typeof Favorites>) {
  mount('favorites', host, Favorites, props)
}

export function industryTree(host: Element, props: ComponentProps<typeof IndustryTree>) {
  mount('industry', host, IndustryTree, props)
}

export function ledger(host: Element, props: ComponentProps<typeof Ledger>) {
  mount('report', host, Ledger, props)
}

export function batch(host: Element, props: ComponentProps<typeof BatchTrace>) {
  mount('report', host, BatchTrace, props)
}

export { createNavigation } from './router'
export { connectSpecialist } from './engine/connectSpecialist'

export function layout(host: Element, props: ComponentProps<typeof CatalogLayout>) {
  mount('layout', host, CatalogLayout, props)
}

export function stage(host: Element, props: ComponentProps<typeof ProcessStage>) {
  mount('stage', host, ProcessStage, props)
}

export function directory(host: Element, props: ComponentProps<typeof IndustryDirectory>) {
  mount('page', host, IndustryDirectory, props)
}

export function sheet(host: Element, props: ComponentProps<typeof RouteSheet>) {
  mount('page', host, RouteSheet, props)
}
