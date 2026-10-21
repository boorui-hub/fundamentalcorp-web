import Link from 'next/link'
import type {TrafficSummary} from '@/lib/traffic'

export function TrafficPanel({traffic}:{traffic:TrafficSummary}){
 const peak=Math.max(1,...traffic.daily.map(day=>day.views))
 return <section className="ic-traffic" aria-labelledby="traffic-title">
  <div className="ic-workspace__analysis-heading"><div><h2 id="traffic-title">网站访问分析</h2><p>本月访问趋势与页面表现</p></div><Link className="ic-action-text" href="/admin/visitors">查看访客记录 →</Link></div>
  <div className="ic-workspace__metrics"><div><span>本月浏览量</span><strong>{traffic.views}</strong><small>页面访问上报次数</small></div><div><span>访问会话</span><strong>{traffic.sessions}</strong><small>本月有页面访问的会话</small></div><div><span>上月浏览量</span><strong>{traffic.previousViews}</strong><small>上月完整自然月</small></div><div><span>较上月变化</span><strong>{traffic.change===null?'—':`${traffic.change>0?'+':''}${traffic.change}%`}</strong><small>{traffic.change===null?'上月无浏览量，暂不计算':'本月累计与上月全月比较'}</small></div></div>
  <div className="ic-traffic__trend"><h3>每日浏览量</h3>
   {!traffic.views&&<p className="ic-analysis-empty">本月暂无页面访问记录。</p>}
   <svg viewBox="0 0 640 160" role="img" aria-label={`本月每日浏览量，总计 ${traffic.views} 次；下方可展开每日数据`}>
    <line x1="12" y1="130" x2="628" y2="130" stroke="currentColor" opacity=".15"/>
    {traffic.daily.map((day,index)=>{const width=616/traffic.daily.length,height=day.views/peak*100;return <g key={day.date}><title>{day.date + "：" + day.views + " 次"}</title><rect x={12+index*width+2} y={130-height} width={Math.max(1,width-4)} height={height} rx="2" fill="currentColor"/>{(index===0||(index+1)%5===0||index===traffic.daily.length-1)&&<text x={12+(index+.5)*width} y="150" textAnchor="middle">{index+1}日</text>}</g>})}
    <text x="12" y="16">单日最高 {peak===1&&!traffic.views?0:peak} 次</text>
   </svg>
   <details><summary>查看每日数据</summary><div className="ic-traffic__daily">{traffic.daily.map(day=><div key={day.date}><time dateTime={day.date}>{day.date.slice(5)}</time><strong>{day.views} 次</strong></div>)}</div></details>
  </div>
  <div className="ic-workspace__analysis ic-workspace__conversion">{([{title:'热门页面',rows:traffic.pages},{title:'访问来源',rows:traffic.sources},{title:'流量类型',rows:traffic.channels}]).map(group=><div key={group.title}><h3>{group.title} · 前 10 项</h3>{group.rows.map(row=><div className="ic-metric-row" key={row.label}><div><span>{row.label==='direct'?'直接／未知':row.label}</span><strong>{row.count} 次 · {(row.count/traffic.views*100).toFixed(1)}%</strong></div><meter min={0} max={Math.max(1,traffic.views)} value={row.count} aria-label={`${row.label}：${row.count} 次`}/></div>)}{!group.rows.length&&<p className="ic-analysis-empty">本月暂无访问记录。</p>}</div>)}</div>
  <div className="ic-traffic__performance"><h3>页面性能 · P75</h3><div className="ic-traffic__vitals">{traffic.vitals.map(metric=><div key={metric.name}><span>{metric.name}</span><strong>{metric.p75===null?'—':metric.name==='CLS'?metric.p75.toFixed(3):`${Math.round(metric.p75)} ms`}</strong><small>{metric.samples?`${metric.samples} 个上报样本`:'暂无有效样本'}</small></div>)}</div><p className="ic-analysis-empty">P75 表示 75% 的上报样本不超过此值；CLS 无单位，其他指标为毫秒。样本按上报记录统计，同一会话可能产生多个样本。</p></div>
  <p className="ic-workspace__note">会话按浏览器标签页存储的标识去重，不代表独立访客。浏览器拦截或未上报的访问不计入；访问来源与线索来源分别统计。</p>
 </section>
}


