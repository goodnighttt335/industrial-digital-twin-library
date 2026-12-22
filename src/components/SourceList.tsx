import { z, type SourceLink } from '../domain/library'
type Props = { sources: SourceLink[] }
export default function SourceList(props: Props) {
  const { sources } = props
  return (
    <>
      <p className="explain">
        {' '}
        下列资料用于核对行业分类、工艺顺序或部分设备与物料。项目报告反映特定企业做法。观察项、追溯键、分流示例和问答是编辑归纳，需按现场工单与检验文件复核。三维工位为原理示意，路线未列出所有辅料、能源、排放或控制措施。链接需联网打开。2026
        年 12 月 21
        日的连通性检查只验证响应或文件头。部分内容参考搜索索引摘要，未逐份通读，未经行业专家签核。{' '}
      </p>
      {sources.map((item, i) => (
        <a key={i} rel="noopener noreferrer" target="_blank" href={item.url} className="source">
          <em>{z(i + 1)}</em>
          <span>
            {item.title}
            <small>{item.note}</small>
          </span>
          <b>↗</b>
        </a>
      ))}
    </>
  )
}
