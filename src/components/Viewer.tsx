import SceneLoader from './SceneLoader'
import type { Device, StationView } from '../domain/catalog'
import RelatedLinks from './RelatedLinks'
import type { Related } from '../domain/registry'
import Bookmark from './Bookmark'
import ViewIcon from './ViewIcon'
import CameraMenu from './CameraMenu'
import type { CameraHandle } from './CameraMenu'
import ModelQuality from './ModelQuality'
import { useTheme } from '../stores/theme'
import { useMemo, useLayoutEffect, useState, useRef } from 'react'
type Props = {
  item: Device | StationView
  related?: Related
  preset?: (v: number[]) => void
}
export default function Viewer(props: Props) {
  const { item, related } = props
  const anchor = useRef<HTMLDivElement>(null),
    details = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null),
    stage = useRef<HTMLDivElement>(null),
    actions = useRef<HTMLDivElement>(null),
    tools = useRef<HTMLDivElement>(null)
  const menu = useRef<CameraHandle>(null)
  const phone = useMemo(() => matchMedia('(max-width:850px), (max-height:515px)'), [])
  const [visible, setVisible] = useState(
    !phone.matches && sessionStorage.getItem('ly.panel') !== 'off',
  )
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement)
  const speeds = [1, 1.5, 2, 0.5]
  const [speed, setSpeed] = useState(0)
  const canExpand = document.fullscreenEnabled
  const root = () => anchor.current!.closest<HTMLElement>('#stationRoot')!
  function sync() {
    if (!anchor.current) return
    root().style.setProperty('--actions-width', actions.current!.offsetWidth + 'px')
    root().style.setProperty(
      '--inset',
      (visible && !phone.matches
        ? Math.round(details.current!.getBoundingClientRect().width + 26)
        : 0) + 'px',
    )
    stage.current!.dispatchEvent(new Event('viewportchange'))
  }
  function changePanel() {
    setVisible(!visible)
    if (!phone.matches) sessionStorage.setItem('ly.panel', visible ? 'off' : 'on')
    if (visible) toggle.current?.focus({ preventScroll: true })
  }
  function changeTheme() {
    useTheme.getState().toggle()
  }
  function expand() {
    if (document.fullscreenElement) document.exitFullscreen()
    else root().requestFullscreen()
  }
  function adapt() {
    setVisible(!phone.matches && sessionStorage.getItem('ly.panel') !== 'off')
  }
  function key(e: KeyboardEvent) {
    if (
      e.key === 'Escape' &&
      !menu.current?.open &&
      phone.matches &&
      visible &&
      !document.fullscreenElement
    ) {
      e.stopImmediatePropagation()
      changePanel()
    }
  }
  function updated() {
    setFullscreen(!!document.fullscreenElement)
    sync()
  }
  function camera(v: number[], id: string) {
    const select = stage.current?.querySelector<HTMLSelectElement>('[data-ui=angle]')
    if (select) {
      select.value = id
      select.dispatchEvent(new Event('change'))
    } else props.preset?.(v)
  }
  useLayoutEffect(() => {
    const resize = new ResizeObserver(sync)
    const state = new MutationObserver(() => {
      const play = tools.current?.querySelector<HTMLElement>('[data-ui=transport] .motion')
      if (play) {
        const live = !!play.textContent?.includes('暂停')
        play.dataset.running = String(live)
        play.setAttribute('aria-label', live ? '暂停' : '播放')
      }
    })

    root().className = 'floatView'
    for (const node of [root(), details.current!, actions.current!]) resize.observe(node)
    const transport = tools.current!.querySelector('[data-ui=transport]')
    if (transport) state.observe(transport, { childList: true, characterData: true, subtree: true })
    phone.addEventListener('change', adapt)
    window.addEventListener('keydown', key, true)
    document.addEventListener('fullscreenchange', updated)
    sync()
    return () => {
      resize.disconnect()
      state.disconnect()
      phone.removeEventListener('change', adapt)
      window.removeEventListener('keydown', key, true)
      document.removeEventListener('fullscreenchange', updated)
    }
  }, [visible, phone])
  return (
    <>
      <div ref={anchor} className="crumb stationCrumb">
        <button aria-label="返回上一级" title="返回上一级" className="backList sceneBack">
          返回
        </button>
        {'route' in item ? (
          <div className="stationNav">
            <button
              aria-label="上一站"
              disabled={!item.previous}
              data-machine={item.previous}
              title={item.previousTitle}
            >
              <ViewIcon name="prev" />
            </button>
            <b>
              {item.number} / {item.count}
            </b>
            <button
              aria-label="下一站"
              disabled={!item.next}
              data-machine={item.next}
              title={item.nextTitle}
            >
              <ViewIcon name="next" />
            </button>
          </div>
        ) : null}
      </div>
      {item.key === '25a-01' && (
        <button className="trainToggle" aria-pressed="false" hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" />
            <circle cx="12" cy="12" r="4" />
          </svg>
          <span>泵组特写</span>
        </button>
      )}
      <div className="stationHeading">
        <h1>{item.title}</h1>
        <code>{item.key.toUpperCase()}</code>
      </div>
      <div ref={actions} className="viewActions">
        {'route' in item && <ModelQuality />}
        <button data-ly="copy" title="复制设备链接" aria-label="复制设备链接">
          <ViewIcon name="share" />
        </button>
        <button
          title="切换日夜模式"
          aria-label="切换日夜模式"
          onClick={changeTheme}
          className="viewTheme"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5m11-11L19 5" />
          </svg>
        </button>
        <Bookmark id={item.key} />
        <button
          ref={toggle}
          aria-controls="workDetails"
          aria-expanded={visible}
          title={visible ? '收起详情' : '展开详情'}
          aria-label={visible ? '收起详情' : '展开详情'}
          onClick={changePanel}
          className="panelToggle"
        >
          <ViewIcon name="panel" />
          <span>详情</span>
        </button>
      </div>
      <div className={'code' in item ? 'stationDesk unitDesk' : 'stationDesk'}>
        <section className="stationViewer">
          <div
            ref={stage}
            onPointerDown={() => menu.current?.reset('')}
            aria-busy="true"
            className="machineStage"
          >
            {'code' in item ? (
              <>
                <select hidden aria-label="视角" data-ui="angle">
                  <option value="iso">透视</option>
                  <option value="front">正视</option>
                  <option value="side">侧视</option>
                  <option value="top">俯视</option>
                </select>
                <div data-ui="legend" />
              </>
            ) : null}
            <SceneLoader label="正在载入三维模型" />
          </div>
          <div ref={tools} data-speed={speeds[speed]} className="stationTools">
            {'code' in item ? (
              <>
                <span data-ui="transport" />
                <button data-ui="auto" aria-pressed="false">
                  {' '}
                  环绕{' '}
                </button>
              </>
            ) : (
              <>
                <button className="motion">暂停</button>
                <input type="range" min="0" max="1000" defaultValue="0" aria-label="工位动画进度" />
              </>
            )}
            {'route' in item ? (
              <>
                <output className="viewTime">0%</output>
                <button
                  title="播放速度"
                  aria-label={'播放速度 ' + speeds[speed] + ' 倍'}
                  onClick={() => setSpeed((i) => (i + 1) % speeds.length)}
                  className="viewSpeed"
                >
                  {speeds[speed]}×{' '}
                </button>
              </>
            ) : null}
            <CameraMenu ref={menu} unit={'code' in item} onChange={camera} />
            <button
              aria-label="复位视角"
              title="复位视角"
              onClick={() => menu.current?.reset('iso')}
              className="resetView"
            >
              <ViewIcon name="reset" />
            </button>
            {canExpand ? (
              <button
                aria-label={fullscreen ? '退出全屏' : '全屏'}
                title={fullscreen ? '退出全屏' : '全屏'}
                onClick={expand}
                className="expandView"
              >
                <ViewIcon name="full" />
              </button>
            ) : null}
            <button aria-label="导出 GLB" title="导出 GLB" className="exportGLB">
              <ViewIcon name="export" />
              <span>导出 GLB</span>
            </button>
          </div>
        </section>
        <section ref={details} id="workDetails" hidden={!visible} className="stationReadout">
          <div className="detailBar">
            <b>
              <ViewIcon name={'route' in item ? 'flow' : 'cube'} />
              {'route' in item ? '工艺信息' : '设备信息'}
            </b>
            <button aria-label="收起详情" title="收起详情" onClick={changePanel}>
              <ViewIcon name="fold" />
            </button>
          </div>
          {item.key === '25a-01' && (
            <section className="pumpReadout">
              <small>P-101　/　10 组部件</small>
              <h2>卧式离心泵组</h2>
              <dl>
                <dt>传动</dt>
                <dd>驱动电机 → 弹性联轴器 → 泵轴与叶轮</dd>
                <dt>流向</dt>
                <dd>左侧吸入口 → 叶轮中心 → 蜗壳 → 顶部出口</dd>
              </dl>
              <div className="checkNote">
                <strong>
                  <ViewIcon name="tip" />
                  哪两处护罩保持静止？
                </strong>
                <p>黄色护罩隔开联轴器，电机尾罩包住风扇。拆解后看看两处护罩与转轴之间的间隙。</p>
              </div>
              <small>运动与尺寸为教学示意。特写模式仅导出泵组模型。</small>
            </section>
          )}
          {'route' in item ? (
            <small>{item.route}　/　{item.key.toUpperCase()}</small>
          ) : (
            <small>化学原料和化学制品　 /　 {item.category}</small>
          )}
          <h2>{item.step}</h2>
          <dl>
            <dt>投入</dt>
            <dd>{item.input}</dd>
            {'extra' in item && item.extra ? (
              <>
                <dt>配套</dt>
                <dd>{item.extra}</dd>
              </>
            ) : null}
            <dt>产出</dt>
            <dd className="product">{item.output}</dd>
            {'side' in item && item.side ? (
              <>
                <dt>分流</dt>
                <dd>{item.side}</dd>
              </>
            ) : null}
          </dl>
          {'route' in item ? (
            <>
              {item.key === '14a-01' ? (
                <div className="milkKey">
                  <strong>管路标带</strong>
                  <div>
                    <span>进乳</span>
                    <span>脱脂乳</span>
                    <span>稀奶油</span>
                  </div>
                  <p>沿箭头看分流。稀奶油一部分回到脱脂乳中，其余从旁路引出。</p>
                </div>
              ) : null}
              {item.observation ? (
                <div className="checkNote">
                  <strong>
                    <ViewIcon name="tip" />
                    现场核对建议
                  </strong>
                  <p>{item.observation}</p>
                </div>
              ) : null}
              <button className="stationSheet" title="保存当前视角和工艺信息，离线查看或打印" disabled>
                <ViewIcon name="export" />
                下载工位讲解单
              </button>
              <a href={item.href} className="mb-link">
                查看完整工艺
                <ViewIcon name="arrow" />
              </a>
              {related ? <RelatedLinks {...related} /> : null}
            </>
          ) : (
            <>
              <div data-ui="balance" />
              <div className="unitHeading">
                <strong>部件</strong>
                <button data-ui="clear" hidden>
                  取消选择
                </button>
              </div>
              <div data-ui="parts" />
              <div className="checkNote">
                <strong data-ui="detail" />
                <p data-ui="copy" />
                <button data-ui="solo" hidden className="mb-link">
                  独立观察
                </button>
              </div>
              <small>教学模型 · 运动与物料变化为示意</small>
            </>
          )}
          <button data-ly="feedback" className="lyFeedback">
            纠错与建议 ↗
          </button>
        </section>
      </div>
      <div hidden className="splitDock">
        <button type="button" aria-pressed="false">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 7l10-5 10 5-10 5 M2 12l10 5 10-5 M2 17l10 5 10-5" />
          </svg>
          <span>爆炸拆解</span>
        </button>
        <div hidden>
          <input type="range" min="0" max="100" aria-label="拆解程度" defaultValue="0" />
          <output>0%</output>
        </div>
        <small />
      </div>
    </>
  )
}
