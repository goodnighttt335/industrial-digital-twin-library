import DirectoryCover from './DirectoryCover'
import HeaderBar from './HeaderBar'
type Props = {
  section: string
  title?: string
  code?: string
  processLink: string
  terms: string[]
  station?: string
  lab?: string
}
export default function CatalogLayout(props: Props) {
  const { section, title, code, processLink, terms, station, lab } = props
  const icons = {
    folder: 'M3 6h7l2 2h9v12H3z M3 11h18',
    search: 'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    cards: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    pin: 'M6 3h12v18l-6-4-6 4z',
    cube: 'M12 2 2 7v10l10 5 10-5V7L12 2zm0 20V12M2 7l10 5 10-5',
    flow: 'M3 4h7v6H3zM14 14h7v6h-7zM10 7h7v4M6 13v4h5',
    menu: 'M3 5h18M3 12h18M3 19h18',
    cross: 'M5 5l14 14M19 5 5 19',
  }
  return (
    <>
      <header className="unified">
        <HeaderBar
          section={section === 'training' ? 'training' : 'equipment'}
          processLink={processLink}
        />
      </header>
      {lab ? (
        <main dangerouslySetInnerHTML={{ __html: lab }} className="lab" />
      ) : (
        <div className="shell">
          <button data-atlas="close" aria-label="关闭目录" className="curtain" />
          <aside className="rail">
            <div className="rheading">
              <b>行业目录</b>
              <small>31 大类</small>
              <button data-atlas="close" aria-label="关闭目录" className="mobile">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d={icons.cross} />
                </svg>
              </button>
            </div>
            <div className="rs">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d={icons.search} />
              </svg>
              <input
                id="tree"
                type="search"
                aria-label="查找行业"
                placeholder={section === 'training' ? '行业、代码或路线' : '行业、路线或设备'}
              />
            </div>
            <div id="links" />
          </aside>
          <main className={station ? 'browser stationPage' : 'browser'}>
            {station ? (
              <div id="stationRoot" />
            ) : (
              <>
                <div className="crumb">
                  <button data-atlas="menu" className="mobile">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                    >
                      <path d={icons.menu} />
                    </svg>
                    行业目录{' '}
                  </button>
                  {title ? (
                    <>
                      <button data-atlas="sector:-1">全部行业</button>　/　{title}
                    </>
                  ) : (
                    <>全部行业</>
                  )}
                  <a href="v03/index.html?projects" className="film">
                    我的项目 ↗
                  </a>
                  <a href="v03/atlas.html">三视图图鉴 ↗</a>
                </div>
                {title ? (
                  <section className="scope">
                    <div>
                      <small>
                        {section === 'training' ? 'PLC 实训' : '三维设备'}　/　{code}
                      </small>
                      <h1>{title}</h1>
                    </div>
                    <form id="lookup">
                      <input
                        id="q"
                        type="search"
                        placeholder={
                          section === 'training' ? '搜索当前练习' : '搜索本行业设备或工序'
                        }
                        aria-label="搜索设备或课程"
                      />
                      <button className="primary">搜索</button>
                    </form>
                    <a href={processLink}>查看相关工艺 ↗</a>
                  </section>
                ) : (
                  <section className="hero">
                    <div className="copy">
                      <span className="eyebrow">
                        {section === 'training'
                          ? 'LEARNING　 /　 PLC LAB'
                          : 'GOODNIGHT　 /　 INDUSTRIAL ATLAS'}
                      </span>
                      <h1>{section === 'training' ? 'PLC 仿真实训' : '三维设备库'}</h1>
                      <p>
                        {section === 'training'
                          ? '接通逻辑、逐步验证，再回到设备看动作。'
                          : '按行业找设备，查看工位动作与物料变化。可拆装设备单独列出。'}
                      </p>
                      <form id="lookup">
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d={icons.search} />
                        </svg>
                        <input
                          id="q"
                          type="search"
                          aria-label="搜索设备或课程"
                          placeholder={
                            section === 'training'
                              ? '搜索实训任务、逻辑练习'
                              : '搜索设备、部件、工序或行业'
                          }
                          autoComplete="off"
                        />
                        <button className="primary">搜索</button>
                      </form>
                      <div className="terms">
                        {section === 'training' ? (
                          <>
                            <a href="v03/index.html?lesson=0">从串联开始 →</a>
                            <a href="v03/index.html?challenge">缺片挑战 →</a>
                          </>
                        ) : (
                          <>
                            {terms.map((term, i) => (
                              <button key={term} data-atlas={'hint:' + i}>
                                {term}
                              </button>
                            ))}
                          </>
                        )}
                      </div>
                    </div>
                    <a href="stack/index.html#run" className="heroModel">
                      <span className="orbit" />
                      <DirectoryCover featured variant="cards"
                        src={section === 'training' ? 'v03/assembly.webp' : 'v03/hero.webp'}
                        alt="双头叠片机"
                      />
                      <b>▶　进入叠片工作台</b>
                    </a>
                  </section>
                )}
                <section id="list" />
              </>
            )}
          </main>
        </div>
      )}
    </>
  )
}
