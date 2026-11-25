'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useAuth,useConfig} from '@payloadcms/ui'
import {formatAdminURL} from 'payload/shared'
import {
  LayoutDashboard,
  Layers,
  Palette,
  FileText,
  HardDrive,
  Cpu,
  Workflow,
  Sparkles,
  Users,
  Building,
  DollarSign,
  Inbox,
  Filter,
  BarChart3,
  Globe2,
  Settings,
  Sliders,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Eye,
  CheckCircle2,
  FileCheck2,
  ShoppingBag,
  TrendingUp,
  LogOut,
  Image as ImageIcon
} from 'lucide-react'

interface NavItem {
  href: string
  label: string
  Icon: any
  badge?: string
  isNew?: boolean
}

interface NavGroup {
  id: string
  title: string
  subtitle: string
  Icon: any
  items: NavItem[]
}

export function AdminLinks() {
  const pathname = usePathname()
  const {user} = useAuth()
  const {config} = useConfig()
  const [collapsed, setCollapsed] = useState(false)
  const [activeGroup, setActiveGroup] = useState<string>('content')
  const logoutHref = formatAdminURL({adminRoute: config.routes.admin, path: config.admin.routes.logout ?? '/logout'})
  const email = user?.email || '未登录'
  const displayName = (user as {name?: string | null} | null)?.name || email.split('@')[0]

  const groups: NavGroup[] = [
    {
      id: 'dashboard',
      title: '概览',
      subtitle: 'Dashboard',
      Icon: LayoutDashboard,
      items: [
        { href: '/admin', label: '业务总览仪表盘', Icon: BarChart3 },
        { href: '/admin/visitors', label: '访客与流量统计', Icon: Globe2 },
        { href: '/admin/collections/analytics', label: '页面性能与访问明细', Icon: BarChart3 },
        { href: '/admin/business', label: '销售业务与回款 ROI', Icon: TrendingUp }
      ]
    },
    {
      id: 'content',
      title: '内容与建站',
      subtitle: 'Builder & Content',
      Icon: Layers,
      items: [
        { href: '/admin/builder', label: '可视化建站工作台', Icon: Sparkles, badge: 'PRO 所见即所得', isNew: true },
        { href: '/admin/globals/site-builder', label: '页面设计与导航配置', Icon: Palette },
        { href: '/admin/collections/posts', label: '博客与技术文章', Icon: FileText },
        { href: '/admin/collections/products', label: '芯片产品数据中心', Icon: Cpu },
        { href: '/admin/collections/series', label: '产品系列与参数列定义', Icon: Layers },
        { href: '/admin/collections/cross-brand-parts', label: '跨品牌料号库', Icon: Cpu },
        { href: '/admin/collections/part-records', label: '料号登记档案', Icon: HardDrive },
        { href: '/admin/collections/part-queries', label: '料号核验请求', Icon: FileText },
        { href: '/admin/collections/applications', label: '行业解决方案库', Icon: Workflow },
        { href: '/admin/collections/media', label: '媒体资产库', Icon: ImageIcon },
        { href: '/admin/collections/videos', label: '视频资产', Icon: FileText },
        { href: '/admin/collections/documents', label: '技术资料库', Icon: FileText },
        { href: '/admin/collections/document-requests', label: '资料申请审批', Icon: CheckCircle2 }
      ]
    },
    {
      id: 'crm',
      title: '营销与线索',
      subtitle: 'CRM & Pipeline',
      Icon: Inbox,
      items: [
        { href: '/admin/pipeline', label: '销售管道 (Kanban)', Icon: Filter, badge: 'BANT' },
        { href: '/admin/collections/leads', label: '用户询盘提交', Icon: Inbox },
        { href: '/admin/collections/quotes', label: '报价单管理', Icon: FileCheck2 },
        { href: '/admin/collections/samples', label: '样品申请审批', Icon: CheckCircle2 },
        { href: '/admin/collections/orders', label: '订单合同管理', Icon: ShoppingBag },
        { href: '/admin/collections/payments', label: '回款记录', Icon: DollarSign },
        { href: '/admin/collections/follow-ups', label: '客户跟进记录', Icon: Inbox },
        { href: '/admin/collections/campaigns', label: '市场活动管理', Icon: TrendingUp },
        { href: '/admin/collections/expenses', label: '费用支出', Icon: DollarSign },
        { href: '/admin/collections/business-files', label: '合同与业务文件', Icon: FileCheck2 }
      ]
    },
    {
      id: 'settings',
      title: '系统与配置',
      subtitle: 'System Settings',
      Icon: Settings,
      items: [
        { href: '/admin/globals/site-settings', label: '全站品牌与联系方式', Icon: Sliders },
        { href: '/admin/globals/theme-config', label: '主题与模板切换', Icon: Palette },
        { href: '/admin/collections/users', label: '团队与成员权限', Icon: Users },
        { href: '/admin/collections/teams', label: '研发销售部门组织', Icon: Building },
        { href: '/admin/image-guide', label: '规范尺寸指南', Icon: Eye }
      ]
    }
  ]

  // Automatically open the group that contains the current pathname
  useEffect(() => {
    for (const g of groups) {
      if (g.items.some(item => item.href === pathname || (item.href !== '/admin' && pathname.startsWith(item.href)))) {
        setActiveGroup(g.id)
        break
      }
    }
  }, [pathname])

  const toggleSidebar = () => {
    const next = !collapsed
    setCollapsed(next)
    document.body.classList.toggle('ic-sidebar-collapsed', next)
  }

  return (
    <div className={`ic-nav-shell ${collapsed ? 'ic-nav-shell--collapsed' : ''}`}>
      {/* 侧边栏顶部控制与折叠按钮 [<|] */}
      <div className="ic-nav-toggle-row">
        {!collapsed && (
          <div className="ic-nav-brand-title">
            <span className="ic-lime-dot" />
            <span>模块化业务中枢</span>
          </div>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          className="ic-sidebar-toggle-btn"
          title={collapsed ? '展开侧边栏 [|>]' : '收起至极窄模式 [<|]'}
          aria-label={collapsed ? '展开菜单' : '收起菜单'}
          aria-expanded={!collapsed}
          aria-controls="ic-admin-navigation"
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      {/* 四大模块化手风琴导航 */}
      <div id="ic-admin-navigation" className="ic-nav-groups-container">
        {groups.map(group => {
          const isOpen = activeGroup === group.id
          const GroupIcon = group.Icon

          return (
            <div key={group.id} className={`ic-nav-group ${isOpen ? 'ic-nav-group--open' : ''}`}>
              {/* 分组标题头（支持单开手风琴） */}
              <button
                type="button"
                onClick={() => {
                  if (collapsed) setCollapsed(false)
                  setActiveGroup(isOpen ? '' : group.id)
                }}
                className={`ic-nav-group-header ${isOpen ? 'active' : ''}`}
                title={group.title}
                id={`ic-nav-group-${group.id}-trigger`}
                aria-expanded={isOpen}
                aria-controls={`ic-nav-group-${group.id}`}
              >
                <div className="ic-nav-group-header__left">
                  <GroupIcon size={17} className="ic-nav-group-icon" />
                  {!collapsed && (
                    <div className="ic-nav-group-label">
                      <strong>{group.title}</strong>
                      <small>{group.subtitle}</small>
                    </div>
                  )}
                </div>
                {!collapsed && (
                  <span className="ic-accordion-arrow">
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </span>
                )}
              </button>

              {/* 手风琴展开项 */}
              {isOpen && (
                <div id={`ic-nav-group-${group.id}`} className="ic-nav-subitems" role="region" aria-labelledby={`ic-nav-group-${group.id}-trigger`}>
                  {group.items.map(item => {
                    const isCurrent = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
                    const ItemIcon = item.Icon

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`ic-nav-sublink ${isCurrent ? 'active' : ''} ${item.isNew ? 'ic-nav-sublink--highlight' : ''}`}
                        title={item.label}
                        aria-current={isCurrent ? 'page' : undefined}
                      >
                        <ItemIcon size={16} className="ic-nav-subicon" />
                        {!collapsed && (
                          <div className="ic-nav-subtext">
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className={`ic-nav-badge ${item.isNew ? 'ic-nav-badge--lime' : ''}`}>
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                        {isCurrent && <span className="ic-active-lime-bar" />}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 极窄模式快速官网访问 + 底部用户卡 */}
      <div className="ic-nav-footer">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="ic-nav-portal-link"
          title="在新窗口查看独立站首页 ↗"
        >
          <Globe2 size={16} />
          {!collapsed && <span>独立站前台 ↗</span>}
        </a>
        {collapsed ? (
          <Link className="ic-nav-user ic-nav-user--collapsed" href={logoutHref} title={`退出登录（${email}）`} aria-label="退出登录">
            <LogOut size={16} />
          </Link>
        ) : (
          <div className="ic-nav-user">
            <span className="ic-nav-user__avatar" aria-hidden>{displayName.slice(0, 1).toUpperCase()}</span>
            <span className="ic-nav-user__text">
              <strong>{displayName}</strong>
              <small>{email}</small>
            </span>
            <Link className="ic-nav-user__out" href={logoutHref} title="退出登录" aria-label="退出登录">
              <LogOut size={15} />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
