import Bookmark from './Bookmark'
type Props = {
  industry: number | null
  query: string
  actions: [string, string, string, string][]
  lessonNames: string[]
  workbench: string
  clean: (text: string) => string
}
export default function TrainingCatalog(props: Props) {
  const { industry, query, workbench, clean } = props

  const general = industry !== null && industry !== 34 && industry !== 38
  const tasks = props.actions
    .map(([title, desc, art, link], id) => ({ title, desc, art, link, id }))
    .filter(({ id, title, desc }) => {
      if (
        (general && (id < 7 || id >= 10)) ||
        (industry === 34 && id < 10) ||
        (industry === 38 && id >= 7)
      )
        return false
      return clean(title + desc).includes(query)
    })
  const lessons =
    industry === 34
      ? []
      : props.lessonNames
          .map((title, id) => ({ title, id }))
          .filter((l) => clean(l.title).includes(query))
  const stack =
    (industry === null || industry === 38) &&
    clean('锂电池叠片机 PLC 编程 电气设计 仿真 故障诊断').includes(query)
  return (
    <>
      {stack ? (
        <a href="stack/index.html#run" className="stackEntry">
          <b>双头锂电池叠片机</b>
          <span>工艺 · 机械 · 电气 · PLC 编程 · 仿真 · 故障诊断</span>
          <strong>进入联动案例 →</strong>
        </a>
      ) : null}
      {general ? (
        <div className="trainingNote">
          {' '}
          当前行业暂无专属任务，以下为跨行业通用练习。<button data-atlas="reset">全部实训 →</button>
        </div>
      ) : null}
      <div className="sectionline">
        <h2>{general ? '通用 PLC 练习' : 'PLC 实训'}</h2>
        {query ? <button data-atlas="clear">清除搜索 ×</button> : null}
        <span>仅在浏览器内模拟</span>
      </div>
      {lessons.length ? (
        <div className="lessons">
          {lessons.map((l) => (
            <a key={l.id} href={workbench + 'lesson=' + l.id}>
              {String(l.id + 1).padStart(2, '0')}　{l.title} ↗
            </a>
          ))}
        </div>
      ) : null}
      <div className="samples">
        {tasks.map((task) => (
          <article key={task.id} className="sample">
            <a href={task.link} className="inspect">
              <div className="render">
                <img src={'v03/' + task.art + '.webp'} alt="" />
                <span>实训任务</span>
              </div>
              <div className="meta">
                <h3>{task.title} ↗</h3>
                <small>{task.desc}</small>
              </div>
            </a>
            <Bookmark id={'task' + task.id} />
          </article>
        ))}
      </div>
      {!lessons.length && !tasks.length && !stack ? (
        <div className="nothing">暂无匹配任务</div>
      ) : null}
    </>
  )
}
