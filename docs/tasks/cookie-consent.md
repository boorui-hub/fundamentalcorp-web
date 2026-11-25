# Cookie 同意与 Google 投放信号（Consent Mode v2）

## 用户看到的

1. 首次访问任意官网页面时，左下角出现一张卡片：一句说明 + `全部接受` + `设置` + 右上角 `×`。
2. 点 `设置` 展开四个开关：网站分析、广告、广告个性化、用户数据。选完点 `保存`。
3. 选择结果记在浏览器一年；再次访问不打扰。页脚「Cookie 设置」随时可改。
4. 新增 `/cookie-policy` 页面（中/英/越），说明本站实际下发哪些存储、Google 收到什么、怎么改。

## 只有满足条件才出现

- 后台「站点设置」的 `GTM 容器 ID` 与 `GA4 度量 ID` **都为空时**：不加载任何第三方脚本，也**不弹横幅**（没有需要同意的事，弹了是噪音）。
- 填了 ID 才弹横幅。ID 留空即彻底关闭第三方，不需要改代码。

## 三个按钮到底做什么

| 操作 | 存储 | 第三方脚本 |
|---|---|---|
| 全部接受 | 写 cookie（四项 granted） | 加载 GTM 容器 + gtag.js；同一脚本文案里先 `consent default denied`、再 `update granted`、最后才注入外链 |
| 设置→只开分析 | 写 cookie（analytics granted，广告三项 denied） | 加载，但广告三项为 denied |
| 设置→全关 / 点 `×` | 写 cookie（四项 denied） | **一个字节都不加载** |

拒绝即不加载，而不是「加载了但告诉 Google 别说出去」。这样对访客的解释最简单，也不依赖 Google 的无 cookie ping 行为。

## 技术边界

- 纯函数放 `lib/consent.ts`（解析/序列化/ID 消毒/Google 信号映射/加载计划），`tests/consent.test.ts` 覆盖；文案在 `lib/consent-copy.ts`，三语键完整性有断言。
- 服务端读 `ic_consent` cookie 后直接渲染横幅与脚本，避免闪烁；客户端只负责交互与 `gtag('consent','update')`。
- ID 一律正则白名单（`GTM-[A-Z0-9]{4,12}` / `G-[A-Z0-9]{4,12}`），不合法就当没填，绝不拼进 URL。
- 站点设置是公开可读的 global，新增字段与 `phone` 一样会出现在页面里；ID 本身是公开信息。
- 不改自建统计（`components/Analytics.tsx` 走 sessionStorage、不下发 cookie，按现行 ePrivacy 口径属免同意）。
- 政策文案只写站内真实发生的事；运营主体、保留期限等企业未确认的信息一律标注待确认，不编造。

## 不做

- 不接 Google 认证 CMP（用户选的是自建外观 + 手动信号）。
- 不给 /privacy 现有四段文案加内容，Cookie 相关全部落在新页。
- 不引入任何新的运行时依赖。

## 落地位置

| 东西 | 在哪 |
|---|---|
| 解析 / 序列化 / ID 白名单 / 四类信号 / 首屏装载决策 | `lib/consent.ts`（纯函数，`tests/consent.test.ts`） |
| 三语文案与政策页六段 | `lib/consent-copy.ts`（三语键完整性有断言） |
| 后台填写处 | 站点设置 → 「GTM 容器 ID」「GA4 度量 ID」，`globals/index.ts` 的 `tagIdField()` 带格式校验 |
| 横幅与点击后的脚本注入 | `components/CookieConsent.tsx`（`'use client'`，由 `app/(frontend)/layout.tsx` 渲染） |
| 首屏默认 denied 的内联脚本 | `app/(frontend)/layout.tsx`：`consentFrame()` 决定，未表态时 HTML 里不出现任何第三方地址 |
| 同意后的第三方脚本加载方式 | 由首屏内联脚本 `document.createElement('script')` 注入，不写 `<script async src>`。React 会把 head 里的 async 外链搬到内联脚本之前，HTML 里的先后顺序不可信——第三方可能在 default 之前就开始采集（`tests/consent.test.ts` 里三条位置断言钉住这件事） |
| 重新打开入口 | 页脚「Cookie 设置」按钮 → `window.dispatchEvent(new CustomEvent('ic:consent-open'))`；`/cookie-policy` 里也有同一个按钮 |
| 政策页 | `app/(frontend)/cookie-policy/page.tsx` + `templates/dark-tech/CookiePolicy.tsx`（可选视图，其它模板走路由内置兜底） |
| 配色 | `templates/dark-tech/styles.css` 的 `.ic-consent-*` / `.footer-consent-button`（模板里 `button{color:inherit}`、`a{color:inherit}` 未分层，压不过 Tailwind 的文字色工具类，必须显式声明） |
| 真实运行记录 | `scripts/verify-cookie-consent.ts`（会临时改写站点设置的两个 ID，结束时恢复原值） |

## 验收记录

Cookie 名 `ic_consent`，`SameSite=Lax`，一年，内容形如
`{"v":1,"a":1,"ad":0,"ap":0,"au":0,"t":"2026-10-24T10:00:00.000Z"}`；用途集合变化时上调 `CONSENT_VERSION`，旧记录自动视为没选过、重新询问。

`npx tsx scripts/verify-cookie-consent.ts`（2026-10-24，本地 3100 生产构建；脚本临时把两个 ID 写成测试值，跑完恢复原值 `(空)`）：

```
  站点设置原值：gtmId=(空) ga4Id=(空)
PASS 后台 ID 留空时首页不弹 Cookie 横幅
PASS 后台 ID 留空时首页没有任何 gtag 代码
PASS 即使浏览器里存着同意记录，没配 ID 也不加载第三方
PASS 填了投放 ID 才出现 Cookie 横幅
PASS 首屏先把四项同意默认写成 denied
PASS 还没同意时 HTML 里连第三方地址都没有
PASS 已经全部拒绝的访客不再被打扰
PASS 全部拒绝＝HTML 里没有任何第三方地址
PASS 同意后 gtm.js 与 gtag.js 的地址才出现，且小写 ID 已归一成大写
PASS 第三方地址只写在我们自己的内联脚本里，HTML 没有能被直接加载的外链标签
PASS 默认拒绝 → 同意信号 → 注入脚本，三步在同一段脚本里按顺序执行：default@3951 update@4091 地址@4320
PASS 同意后带着 GA4 config 调用
PASS /cookie-policy 在 zh 返回 200 且六段齐全
PASS /cookie-policy 在 en 返回 200 且六段齐全
PASS /cookie-policy 在 vi 返回 200 且六段齐全
PASS 政策页如实写出 ic_site_locale / ic_consent 两条第一方记录
PASS 政策页没编造运营主体，留白写成「待企业确认」
PASS 浏览器首屏看到横幅
PASS 横幅出现时还没有任何 Google 请求
PASS 设置面板里有四个开关
PASS 保存偏好后浏览器记下「只开分析」：ic_consent=%7B%22v%22%3A1%2C%22a%22%3A1%2C%22ad%22%3A0%2C…
PASS 只开分析也会加载容器（分析用途已经 granted）：…/gtm.js?id=GTM-TEST1234 …/gtag/js?id=G-TEST987654
PASS 浏览器里第一条 consent 信号是四项全 denied 的 default
PASS 保存偏好后的 update 信号：分析 granted、广告三项仍 denied
PASS 点 × 记为四项全部拒绝：{"v":1,"a":0,"ad":0,"ap":0,"au":0,"t":"2026-10-24T10:39:22.833Z"}
PASS 点 × 之后不发任何 Google 请求
PASS 刷新后不再打扰已经表过态的访客
PASS 页脚「Cookie 设置」能重新打开横幅
PASS 后台站点设置里有「GTM 容器 ID」「GA4 度量 ID」两个输入框
PASS 字段说明写清「留空即不加载」
PASS 填进脚本注入样子的 ID 被字段校验挡下，库里没写进去
PASS 只改了两个 ID，品牌名与标语没被动过
```

截图：`scratch/consent-banner.png`（首屏横幅）、`scratch/consent-reopened.png`（四个开关）、`scratch/consent-admin-settings.png`（后台字段 + 校验报错）。

### 这一轮验证抓到并修掉的缺陷

第一版把第三方脚本写成 `<head>` 里的 `<script async src="https://www.googletagmanager.com/…">`，
指望它排在内联同意脚本之后。实测 React 会把带 `async` 的外部脚本整体前移（地址出现在 HTML 第 1970
字符，内联同意代码在 3682），已同意的访客可能让 gtag.js 抢在 `consent default` 之前开始采集——
这正是 Consent Mode v2 要防的事。现在 HTML 里不再有任何可直接加载的第三方外链标签，改由那段第一方
内联脚本在写完 default + update 之后 `createElement` 注入，顺序由执行顺序保证；
`tests/consent.test.ts` 与验证脚本都按新契约断言（`ConsentFrame` 去掉了 `gtm` / `ga4` 两个字段）。

### 与本功能无关、但会挡住「在后台填 ID」的既有问题

站点设置里 `搜索与社交分享图` 与 `首屏桌面封面` 当前都指向 `circuit.jpg`（2000×1333），比例校验不过，
导致后台**任何一次保存都会失败**（报错见 `scratch/consent-admin-settings.png` 顶部提示）。
投放要上线必须先把这两张图换成 1200×630 与 1920×1080 的素材，或把它们的用途改成 `legacy`。
验证脚本因此绕过 `updateGlobal`，直接对 `site_settings.gtm_id / ga4_id` 两列写测试值并在结束时恢复。


