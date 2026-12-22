import { Fragment } from 'react'
type Props = { groups: { href: string; title: string }[][] }
export default function Favorites(props: Props) {
  const { groups } = props
  const titles = ['行业工艺', '三维设备', '教学流程', '实训任务']
  return (
    <>
      <button aria-label="关闭收藏夹" className="exit close">
        ×
      </button>
      <h2>我的收藏</h2>
      <p>仅保存在当前浏览器，清除网站数据后会丢失。</p>
      {groups.map((group, i) => (
        <Fragment key={i}>
          {group.length ? (
            <h3>
              {titles[i]}　{group.length}
            </h3>
          ) : null}
          {group.map((row) => (
            <a key={row.href} href={row.href}>
              {row.title} ↗
            </a>
          ))}
        </Fragment>
      ))}
      {!groups.some((g) => g.length) ? (
        <div className="emptySaved">
          <b>还没有收藏</b>
          <p>点击收藏路线或设备和实训卡片上的书签，即可在这里继续查看。</p>
          <a href="library.html#all">浏览工艺路线 →</a>
          <a href="equipment.html#equipment">查找三维设备 →</a>
        </div>
      ) : null}
    </>
  )
}
