export const steps=[
 ['载箱接近','车载滚筒保持静止，料箱随车靠近固定输送机。','AGV'],
 ['对接等待','车已到位。只有接收区可用，箱子才会离开车面。','AGV'],
 ['同步移交','两段辊面等速。观察箱底经过接缝时的支承变化。','AGV + CV'],
 ['到位缓存','料箱离开车面，固定滚筒把它送到末端检测区。','CV'],
 ['空车返回','箱子留在接收位，空车离开。一次任务只交付一个箱子。','CV + AGV']
]
export const times=[0,3,4,6.3,9],markers=[1.8,3.5,5.6,7.6,10.8]
export const stop=4
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function sim(t,blocked=false){
 t=Math.max(0,Math.min(t,blocked?stop:12))
 const wait=blocked&&t===stop,stage=wait?1:times.filter(n=>t>=n).length-1
 const car=-2.57+1.8*(smooth(t/3)-smooth((t-9)/3))
 const s=2.5*clamp((t-4)/5),x=t<3?car:-.77+s
 const host=x<-.23?'车载辊台':x<=.266?'两段共托':'固定辊道'
 return {t,stage,car,x,s,wait,host,arrived:t>=9,docked:t>=3&&t<=9,permit:!blocked&&t>=3&&t<9,delivered:t>=9?1:0}
}
