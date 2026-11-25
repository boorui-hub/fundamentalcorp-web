import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import Link from 'next/link'
import type {TemplatePages} from '../contracts'
export default function Privacy(){return <><PageIntro title="隐私说明" eyebrow="PRIVACY" description="了解本网站如何处理您主动提交的信息。"/><article className="page-content article"><h2>咨询信息</h2><p>提交需求时，我们收集公司名称、联系人、邮箱、可选电话、应用领域及需求描述，用于处理咨询与后续沟通。请勿填写与项目无关的敏感信息。</p><h2>访问统计</h2><p>网站记录访客 IP（通过可信代理获取时）、服务器接收时间、页面路径、来源页面、浏览器与设备信息、会话标识和性能指标，用于了解访问情况及改善体验。会话标识存放在浏览器 sessionStorage 中，统计不包含表单正文。</p><h2>Cookie 与同类技术</h2><p>本站只在浏览器里保存两条记录：ic_site_locale 记住您选择的界面语言，ic_consent 记住您对数据用途的选择，两者均保存一年；访问统计使用 sessionStorage 中的会话标识，关闭标签页即消失，不写入 Cookie。在您做出选择之前，页面不加载任何第三方脚本。详见<Link href="/cookie-policy">Cookie 政策</Link>。</p><h2>访问与管理</h2><p>询盘与访客记录仅供已授权的后台人员查看和跟进，用于处理本次咨询及后续沟通。您可通过页脚的联系方式或原咨询渠道提出查阅、更正或删除请求。</p></article></>}
