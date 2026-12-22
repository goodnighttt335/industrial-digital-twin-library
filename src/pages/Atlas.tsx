import { units as rawUnits } from '../three/units.js'
export default function Atlas() {
  const units: [string, string, string, string[][]][] = [
    ...(rawUnits as unknown as [string, string, string, string[][]][]),
    [
      'B-017',
      '周转箱',
      '在车载辊台和固定辊道之间转移，贯穿同一次任务。',
      [['底板'], ['箱壁加强筋'], ['箱口'], ['编号牌']],
    ],
  ]
  return (
    <>
      <main>
        <nav>
          <a href="index.html">← 返回行业工艺</a>　　 良夜工业　 /　 核心设备三视图
        </nav>
        <div id="all">
          {units.map(([id, title, desc, parts], i) => (
            <article key={id} id={'unit' + i}>
              <header>
                <div>
                  <small>LY 27　 /　 {id} 　 ·　 1F 线边接驳区</small>
                  <h1>{title}</h1>
                  <p>{desc}</p>
                </div>
                <b>教学样例　 /　 非工程比例</b>
              </header>
              <div className="row">
                {['front', 'side', 'angle'].map((v, j) => (
                  <section key={v}>
                    <img src={'art/' + i + v + '.webp'} alt={title} />
                    {['正视', '侧视', '45° 透视'][j]}
                  </section>
                ))}
              </div>
              <footer>
                <p>{parts.map((a) => a[0]).join('　 /　 ')}</p>
                <a href="site.html?s=4">打开三维图纸 ↗</a>
              </footer>
            </article>
          ))}
        </div>
      </main>
    </>
  )
}
