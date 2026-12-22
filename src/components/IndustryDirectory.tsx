import { z, preview, type Article } from '../domain/library'
import IssueChecks from './IssueChecks'
import { useState, useSyncExternalStore } from 'react'

const compact = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(max-width: 768px)')
  : null

function subscribe(notify: () => void) {
  compact?.addEventListener('change', notify)
  return () => compact?.removeEventListener('change', notify)
}

function DirectoryCover({ src, alt = '', featured = false }: {
  src: string
  alt?: string
  featured?: boolean
}) {
  const mobile = useSyncExternalStore(subscribe, () => compact?.matches ?? false, () => false)
  const thumb = src.replace('process/stations/', 'process/thumbs/')
  const [failed, setFailed] = useState<string[]>([])
  const url = mobile && !failed.includes(thumb) ? thumb : src
  const [loaded, setLoaded] = useState('')
  return (
    <img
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

type Props = {
  code: string
  cases: boolean
  all: Article[]
  codes: string[]
  aliases: Record<string, string>
  name: (code: string) => string
}
export default function IndustryDirectory(props: Props) {
  const { code, cases, all, codes, name } = props
  const highlights = [
    ['22a', '废纸到纸卷', '连续纸幅与复卷', 4, '连续产线'],
    ['36a', '板料到整车', '车身跟随与合装', 6, '随车演示'],
    ['16a', '原烟到片烟箱', '批次流转与分流', 4, '批次流转'],
  ] as const
  const continuous = new Set<string>(highlights.map((h) => h[0]))
  const list = props.all.filter((v) => v.id.startsWith(props.code))
  const total = list.reduce((sum, v) => sum + v.steps.length, 0)
  const groups = ['全部问题', ...new Set(props.all.map((v) => v.category))]
  const [group, setGroup] = useState(groups[0])
  const [word, setWord] = useState('')
  const normalize = (s: string) =>
    String(s)
      .toLowerCase()
      .replace(/[\s、，/-]/g, '')
  const items = (() => {
    const q = normalize(word)
    const result = list.filter((v) => {
      const c = v.id.slice(0, 2)
      return (
        (group === groups[0] || v.category === group) &&
        normalize(
          [
            v.id,
            props.name(c),
            v.title,
            v.q,
            v.answer,
            v.trace,
            v.raw,
            ...v.steps.flat(),
            v.id === '24b' ? '色差' : '',
            props.aliases[c] || '',
          ].join(' '),
        ).includes(q)
      )
    })
    return q
      ? result.sort(
          (a, b) => Number(normalize(b.q).includes(q)) - Number(normalize(a.q).includes(q)),
        )
      : result
  })()
  return (
    <>
      {cases ? (
        <>
          <section className="intro">
            <small>工艺库　 /　 现场问题</small>
            <h1>从车间里的问题查起</h1>
            <p>
              选一个问题，展开查看需要对照的工序和记录。以下是教学分析，结论需结合现场资料复核。
            </p>
            <div className="routes">
              {groups.map((k, i) => (
                <button
                  key={k}
                  aria-pressed={k === group}
                  data-group={k}
                  onClick={(e) => {
                    e.stopPropagation()
                    setGroup(k)
                  }}
                  className={k === group ? 'selected' : undefined}
                >
                  {k}　{i ? all.filter((v) => v.category === k).length : all.length}
                </button>
              ))}
            </div>
            <input
              value={word}
              onChange={(e) => setWord(e.target.value)}
              type="search"
              aria-label="在问题中查找"
              id="findCase"
              placeholder="搜行业、产品或困惑，如轮胎、卷号、色差…"
            />
          </section>
          <div id="caseList">
            {items.map((v) => (
              <details key={v.id} className="issue">
                <summary>
                  <small>
                    C{v.id.slice(0, 2)}　{v.title}
                  </small>
                  <b>{v.q}</b>
                </summary>
                <p>{v.answer}</p>
                <small>记录关系　 /　 {v.trace}</small>
                <IssueChecks v={v} />
                <a href={'#' + v.id + '/batch'} className="link">
                  批次练习 ↗
                </a>
                <a href={'#' + v.id + '/sources'} className="link">
                  资料出处 ↗
                </a>
              </details>
            ))}
            {!items.length ? (
              <p className="field">当前分类没有匹配。可以选择“全部问题”或缩短关键词。</p>
            ) : null}
          </div>
        </>
      ) : code ? (
        <>
          <section className="intro sectorHero">
            <div className="sectorHead">
              <div>
                <small>制造业　 /　 C{code}</small>
                <h1>{name(code)}</h1>
                <p>
                  {list.length} 条代表工艺路线　·　{total} 个三维工序节点
                </p>
              </div>
              <div className="sectorActions">
                <a href={'equipment.html#equipment/' + code} className="sectorLink">
                  本行业三维设备 ↗
                </a>
                <a href="#all" className="sectorLink">
                  ← 返回全行业
                </a>
              </div>
            </div>
          </section>
          <div className="sectorGrid">
            {list.map((v) => (
              <article key={v.id} className="sectorCard">
                <a href={'#' + v.id} className="sectorThumb">
                  <DirectoryCover src={preview(v)} alt={v.title} />
                  <em>{continuous.has(v.id) ? '连续三维' : v.steps.length + ' 工位'}</em>
                </a>
                <div className="sectorBody">
                  <a href={'#' + v.id} className="sectorTitle">
                    <h3>{v.title} ↗</h3>
                  </a>
                  <div className="sectorFlow">
                    {v.raw}　→　{v.steps.at(-1)?.[2]}
                  </div>
                  <p className="sectorQ">{v.q}</p>
                  <div className="sectorLinks">
                    <a href={'#' + v.id} className="primaryLink">
                      三维产线 →
                    </a>
                    <a href={'#' + v.id + '/table/1'}>工序台账</a>
                    <a href={'#' + v.id + '/batch/1'}>批次追溯</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <section className="intro">
            <small>制造业　 /　C13 — C43</small>
            <h1>从产品找到生产线</h1>
            <p>
              {codes.length} 个大类　·　{all.length} 条代表路线　·　{total} 个工序节点
            </p>
            <div className="hotHead">
              <b>热门推荐 · 精选连续三维演示</b>
              <span>
                {highlights.length} 条支持整线连续跟随演示，其余 {all.length - highlights.length}{' '}
                条为分工位三维展示
              </span>
            </div>
            <div className="highlights">
              {highlights.map(([id, title, tag, i, badge]) => (
                <a key={id} href={'#' + id + '/watch/1'}>
                  <DirectoryCover featured src={'process/stations/' + id + '-' + z(i) + '.webp'} />
                  <strong>
                    {title}
                    <em>{badge}</em>
                  </strong>
                  <small>▶　{tag}</small>
                </a>
              ))}
            </div>
            <div className="introActions">
              <button data-all="" className="download">
                ↓ 全库工序表 · {total} 行 CSV
              </button>
              <a href="#cases" className="link">
                按现场问题找工序 ↗
              </a>
            </div>
          </section>
          <div className="catalog">
            {codes.map((x) => (
              <article key={x}>
                <small>C{x}</small>
                <h3>{name(x)}</h3>
                {all
                  .filter((v) => v.id.startsWith(x))
                  .map((v) => (
                    <a key={v.id} href={'#' + v.id} className="product">
                      <DirectoryCover src={preview(v)} />
                      <b>{v.title} ↗</b>
                      <small>
                        {v.raw}　→　{v.steps.at(-1)?.[2]}
                      </small>
                    </a>
                  ))}
              </article>
            ))}
          </div>
        </>
      )}
    </>
  )
}
