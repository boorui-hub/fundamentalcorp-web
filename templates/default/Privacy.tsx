import PageIntro from '@/components/PageIntro'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Privacy(){return <><PageIntro title="隐私说明" eyebrow="PRIVACY" description="了解本网站如何处理您主动提交的信息。"/><article className="page-content article"><h2>咨询信息</h2><p>提交需求时，我们收集公司名称、联系人、邮箱、可选电话、应用领域及需求描述，用于处理咨询与后续沟通。请勿填写与项目无关的敏感信息。</p><h2>访问统计</h2><p>网站记录访客 IP（通过可信代理获取时）、服务器接收时间、页面路径、来源页面、浏览器与设备信息、会话标识和性能指标，用于了解访问情况及改善体验。会话标识存放在浏览器 sessionStorage 中，统计不包含表单正文。</p><h2>访问与管理</h2><p>询盘与访客记录仅供已授权的后台人员查看和跟进。您可通过原咨询渠道提出查阅、更正或删除请求。网站正式运营前需补充并确认运营主体、联系渠道与保留期限。</p><h2>当前状态</h2><p>当前为本地开发版本，请使用测试信息体验表单。正式上线前，应由运营主体确认本说明与实际业务处理方式一致。</p></article></>}
