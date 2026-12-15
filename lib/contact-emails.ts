/* 对外邮箱渠道：地址只来自后台站点设置（site_settings），代码里不写死。
   三个渠道按「一般咨询 → 销售咨询 → 合作咨询」的固定顺序输出，后台没填的渠道不渲染；
   三个渠道都为空时退回旧的单个联系邮箱，保证后台升级后页脚仍有联系入口。 */
export type ContactChannel = 'info' | 'sales' | 'partners'

export interface ContactChannelInput {
  contactEmail?: string | null
  contactEmailInfo?: string | null
  contactEmailSales?: string | null
  contactEmailPartners?: string | null
}

export interface ContactChannelEmail {
  channel: ContactChannel
  address: string
}

const clean = (value?: string | null) => (value ?? '').trim()

export function contactEmailChannels(settings?: ContactChannelInput | null): ContactChannelEmail[] {
  const out: ContactChannelEmail[] = []
  const info = clean(settings?.contactEmailInfo)
  const sales = clean(settings?.contactEmailSales)
  const partners = clean(settings?.contactEmailPartners)
  if (info) out.push({ channel: 'info', address: info })
  if (sales) out.push({ channel: 'sales', address: sales })
  if (partners) out.push({ channel: 'partners', address: partners })
  if (!out.length) {
    const legacy = clean(settings?.contactEmail)
    if (legacy) out.push({ channel: 'info', address: legacy })
  }
  return out
}

/* 某个渠道的地址；该渠道未填时退回旧联系邮箱（无论其他渠道是否填写），仍为空则返回空串，由调用方决定不渲染。 */
export function contactEmailFor(settings: ContactChannelInput | null | undefined, channel: ContactChannel): string {
  const own = contactEmailChannels(settings).find(item => item.channel === channel)?.address
  return own || clean(settings?.contactEmail)
}
