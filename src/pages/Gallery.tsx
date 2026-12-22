import { usePage } from '../usePage'
import { install as theme } from '../controllers/studio-ux'
import { install as exitLink } from '../controllers/return'
export default function Gallery() {
  const gallery = [
    ['LT05', '数控车床', '3', 'course.html?id=3', '区分工件旋转和滑台轴向移动，示意相对运动。'],
    ['VM06', '立式加工中心', '4', 'course.html?id=4', '追踪主轴在移动工件表面的投影。'],
    ['SC07', 'SCARA 装配站', '5', 'course.html?id=5', '观察串联摆臂与竖直滑轴配合完成移交。'],
    [
      'DL08',
      '并联机器人分拣站',
      '6',
      'course.html?id=6',
      '观察三组摆臂与六根平行连杆共同带动末端。',
    ],
    ['ST04', '双头锂电池叠片机', 'machine', 'index.html', '从两侧交替取片，观察移交与叠台换位。'],
    ['E01', '教学电柜', 'cab', 'index.html?page=2', '查看柜内模块的功能分区，追踪教学信号。'],
    ['LF01', '往复式升降台', '0', 'course.html?id=0', '观察上行、下行与端点停留。'],
    ['CT02', '光电计数输送线', '1', 'course.html?id=1', '识别遮挡开始的瞬间，检查有无重复计数。'],
    ['DV03', '侧推式分拣站', '2', 'course.html?id=2', '观察箱子从主线向侧台的移交和推板回程。'],
  ]
  usePage(async (scope) => {
    theme(scope)
    exitLink(scope)
  })
  return (
    <>
      <nav>
        <a href="../library.html">‹ 良夜工业　 /　设备库</a>
        <a href="../atlas.html">AGV、滚筒线与料箱 ↗</a>
      </nav>
      <h1>设备三视图</h1>
      {gallery.map(([code, title, base, link, use]) => (
        <article key={code} id={code + '_' + title}>
          <header>
            <div>
              <small>良夜工业　 /　 {code}　 ·　 1F 教学区</small>
              <h2>{title}</h2>
              <p>用途　{use}</p>
            </div>
            <a href={link}>进入 3D 模型 ↗</a>
          </header>
          <section>
            {['front', 'side', 'angle'].map((v, i) => (
              <figure key={v}>
                <img src={base + v + '.webp'} alt={title} />
                <figcaption>{['正视', '侧视', '45° 透视'][i]}</figcaption>
              </figure>
            ))}
          </section>
        </article>
      ))}
    </>
  )
}
