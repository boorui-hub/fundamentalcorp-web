'use client'
import {OverviewBoard} from './OverviewBoard'
import Link from 'next/link'
import {ArrowRight,ChevronRight,ExternalLink,Inbox,Plus} from 'lucide-react'
import {applicationLabels,statusLabels} from '@/lib/lead'
import {TrafficPanel} from './TrafficPanel'
import type {TrafficSummary} from '@/lib/traffic'

export type LeadPreview={id:number;companyName:string;contactName:string;email:string;application:string;status:string;bantScore:number;source:string;requirementText:string;createdAt:string}
type Summary={window:{label:string};current:number;previous:number;pending:number;change:number|null;views:number;traffic:TrafficSummary;total:number;byStage:Record<string,number>;bySource:Record<string,{count:number;score:number;won:number}>;byApplication:Record<string,number>;funnel:{key:string;label:string;count:number}[];generatedAt:string}
const sourceLabels:Record<string,string>={direct:'直接访问',website_inquiry:'官网询盘',trade_show:'展会',referral:'推荐',outbound:'主动开发'}
const date=(value:string)=>new Date(value).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
const initials=(value:string)=>Array.from(value).slice(0,2).join('')

function MetricBar({label,value,max}:{label:string;value:number;max:number}){
 return <div className="ic-metric-row"><div><span>{label}</span><strong>{value}</strong></div><meter min={0} max={Math.max(max,1)} value={value} aria-label={`${label}：${value}`}/></div>
}

export function DashboardWorkspace({summary}:{summary:Summary}){
 return <main className="ic-workspace">
  <div className="ic-workspace__title"><div><p className="ic-kicker">SALES WORKSPACE <span>/</span> {summary.window.label}</p><h1>业务概览</h1><p className="ic-workspace__subtitle">从询盘到成交，把每一步放在眼前。</p></div><div className="ic-workspace__actions"><Link className="ic-action-secondary" href="/admin/pipeline">销售管道 <ArrowRight size={16}/></Link><Link className="ic-action-primary" href="/admin/collections/leads/create"><Plus size={16}/> 新建线索</Link></div></div>
  <div className="ic-workspace__metrics" aria-label="本月业务指标"><div><span>本月新线索</span><strong>{summary.current}</strong><small>上月 {summary.previous} {summary.change!==null&&<em>{summary.change>0?'+':''}{summary.change}%</em>}</small></div><div><span>待跟进线索</span><strong>{summary.pending}</strong><small>全部月份的新线索</small></div><div><span>线索总数</span><strong>{summary.total}</strong><small>全部可访问线索</small></div><div><span>本月浏览量</span><strong>{summary.views}</strong><small>官网页面访问次数</small></div></div>
  <div className="ic-business-links"><Link href="/admin/business">销售业务、跟进提醒与回款 →</Link><Link href="/admin/image-guide">图片上传尺寸 →</Link></div><OverviewBoard/>
  <div className="ic-workspace__analysis-heading"><div><h2>业务进展</h2><p>本月新增线索的当前状态与来源</p></div><span>统计更新于 {new Date(summary.generatedAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})}</span></div>
  <section className="ic-workspace__analysis" aria-label="业务进展统计"><div><h3>阶段分布</h3>{Object.entries(statusLabels).map(([key,label])=><MetricBar key={key} label={label} value={summary.byStage[key]||0} max={summary.current}/>)}</div><div><h3>来源渠道</h3>{Object.entries(summary.bySource).sort((a,b)=>b[1].count-a[1].count).slice(0,5).map(([key,row])=><MetricBar key={key} label={sourceLabels[key]||key} value={row.count} max={summary.current}/>)}{!Object.keys(summary.bySource).length&&<p className="ic-analysis-empty">本月暂无线索。</p>}</div><div><h3>应用领域</h3>{Object.entries(applicationLabels).map(([key,label])=><MetricBar key={key} label={label} value={summary.byApplication[key]||0} max={summary.current}/>)}</div></section>
  <section className="ic-workspace__analysis ic-workspace__conversion" aria-label="转化与渠道质量">
   <div><h3>本月线索转化漏斗</h3>{summary.funnel.map(row=><MetricBar key={row.key} label={row.label} value={row.count} max={summary.current}/>)}<p className="ic-analysis-empty">按记录的联系、报价、成交顺序统计；跳过的阶段不计入。</p></div>
   <div><h3>各来源线索质量</h3>{Object.entries(summary.bySource).sort((a,b)=>b[1].count-a[1].count).map(([key,row])=><div className="ic-metric-row" key={key}><div><span>{sourceLabels[key]||key}</span><strong>平均 BANT {(row.score/row.count).toFixed(1)}</strong></div><p className="ic-analysis-empty">{row.count} 条线索 · {row.won} 条成交 · 成交率 {(row.won/row.count*100).toFixed(1)}%</p></div>)}{!Object.keys(summary.bySource).length&&<p>本月暂无线索。</p>}</div>
  </section>
  <div className="ic-workspace__analysis-heading"><div><h2>访客信息统计</h2><p>独立于用户提交资料，记录 IP、访问时间和浏览页面。</p></div><Link href="/admin/visitors">查看访客访问记录 →</Link></div><TrafficPanel traffic={summary.traffic}/>
  <p className="ic-workspace__note">数据按上海时区汇总。投放费用与回款 ROI 请到销售业务工作台查看。</p>
 </main>
}

