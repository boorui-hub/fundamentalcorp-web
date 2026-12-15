/* 对外文案的合规底线检查（AdSense / 谷歌搜索质量审核会直接读这些页面）。
   背景：审核前实测发现两类问题——隐私页写着「当前为本地开发版本」，
   以及页脚与悬浮按钮把另一家真实公司的邮箱和电话当成本站联系方式（后台三个联系字段都是空的）。
   这类问题机器完全能判，所以钉成断言，不靠人记。 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'

const SCAN_DIRS = ['templates', 'lib', 'components', 'app']
const SCAN_EXTENSIONS = ['.ts', '.tsx']

async function sources(): Promise<Array<{file: string; text: string}>> {
  const out: Array<{file: string; text: string}> = []
  for (const dir of SCAN_DIRS) {
    const stack = [dir]
    while (stack.length) {
      const current = stack.pop()!
      for (const entry of await fs.readdir(current, {withFileTypes: true})) {
        const full = path.join(current, entry.name)
        if (entry.isDirectory()) {
          stack.push(full)
        } else if (SCAN_EXTENSIONS.some((ext) => entry.name.endsWith(ext))) {
          out.push({file: full.replace(/\\/g, '/'), text: await fs.readFile(full, 'utf8')})
        }
      }
    }
  }
  return out
}

/* 别人的联系方式：一律不允许出现在站内。真实渠道只能来自后台站点设置
   （site_settings 的 contactEmail / phone / address），代码里写死必然张冠李戴。
   这里钉的是具体的邮箱/号码/地址，不是公司名——参考站留下的内部标识不影响审核。 */
const FOREIGN_CONTACTS = [
  'biz@thundersoft.com',
  '010-62662686',
  '中关村技术创新中心',
  '0755-8668-9888',
]

/* 自曝「还没做完」的口径：审核员据此判定站点未准备好面向公众。
   真实信息未确认前应当留空不显示，而不是在页面上公告待办。 */
const UNREADY_MARKERS = [
  '当前为本地开发版本',
  '正式上线前，应由运营主体确认',
  '需补充并确认运营主体',
  'development deployment',
  'phiên bản phát triển thử nghiệm',
]

test('对外文案不出现其他公司的联系方式', async () => {
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    const lower = text.toLowerCase()
    for (const needle of FOREIGN_CONTACTS) {
      if (lower.includes(needle.toLowerCase())) hits.push(`${file}: ${needle}`)
    }
  }
  assert.deepEqual(hits, [], '站内不得写死非本站的邮箱、电话或地址')
})

test('对外文案不自曝未完成状态', async () => {
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    for (const needle of UNREADY_MARKERS) {
      if (text.includes(needle)) hits.push(`${file}: ${needle}`)
    }
  }
  assert.deepEqual(hits, [], '页面不得公告「开发版本 / 待补充」，缺真实信息就不渲染该元素')
})

/* 页脚与关于页的三个邮箱（一般 / 销售 / 合作）只来自后台站点设置的三个渠道字段，
   模板不得写死地址；合作页未填合作邮箱时退回默认联系邮箱，而不是写死的 Partners@。 */
test('三个对外邮箱只来自后台站点设置，模板不写死地址', async () => {
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    for (const needle of ['info@fundamentalcorp.com', 'sales@fundamentalcorp.com', 'partners@fundamentalcorp.com']) {
      if (text.toLowerCase().includes(needle)) hits.push(`${file}: ${needle}`)
    }
  }
  assert.deepEqual(hits, [], '邮箱地址只能由后台站点设置提供（globals/index.ts 的默认值除外）')
  const index = await fs.readFile('templates/dark-tech/index.tsx', 'utf8')
  assert.match(index, /contactEmailChannels\(settings\)/, '页脚必须把后台的三个邮箱渠道传给 Footer')
  const partnership = await fs.readFile('templates/dark-tech/Partnership.tsx', 'utf8')
  assert.match(partnership, /contactEmailFor\(settings,\s*'partners'\)/, '合作页的邮箱必须读后台合作咨询渠道')
})

/* 关于页曾把第三方合作仓库的名称与公司名印在供应网络里。运营方已决定不再对外展示
   该仓库，统一以「物流保障体系」表述；这里钉住三种语言的文案，避免旧名称回潮。 */
test('关于页与合作页文案不再出现第三方仓库名称', async () => {
  const banned = ['神铭', 'Shen Ming', 'SHEN MING', 'Thần Minh', 'kho hợp tác', 'partner warehousing']
  const hits: string[] = []
  for (const file of ['templates/dark-tech/about-copy.ts', 'templates/dark-tech/partnership-copy.ts']) {
    const text = (await fs.readFile(file, 'utf8')).toLowerCase()
    for (const needle of banned) {
      if (text.includes(needle.toLowerCase())) hits.push(`${file}: ${needle}`)
    }
  }
  assert.deepEqual(hits, [], '对外文案不得再出现神铭仓 / SHEN MING GLOBAL 或合作仓储字样')
})

test('隐私政策披露 Cookie 与同类技术', async () => {
  for (const id of ['default', 'minimal', 'dark-tech', 'chip-atlas']) {
    const privacy = await fs.readFile(`templates/${id}/Privacy.tsx`, 'utf8')
    assert.match(privacy, /Cookie/, `${id}/Privacy.tsx 必须披露 Cookie 使用`)
    assert.match(privacy, /\/cookie-policy/, `${id}/Privacy.tsx 必须指向 Cookie 政策页`)
  }
})

test('页脚在三种语言下都有关于与联系入口', async () => {
  const i18n = await fs.readFile('templates/dark-tech/i18n.tsx', 'utf8')
  for (const key of ['footer.link_about', 'footer.link_contact', 'footer.link_privacy']) {
    assert.equal(
      i18n.split(`"${key}"`).length - 1,
      3,
      `${key} 必须在中英越三语各出现一次`,
    )
  }
  const chrome = await fs.readFile('templates/dark-tech/Chrome.tsx', 'utf8')
  assert.match(chrome, /href="\/about"[\s\S]{0,200}footer\.link_about/, '底栏必须有「关于我们」链接')
  assert.match(chrome, /href="\/inquiry"[\s\S]{0,200}footer\.link_contact/, '底栏必须有「联系我们」链接')
})

test('联系方式控件在没有真实号码时不渲染', async () => {
  for (const id of ['dark-tech', 'chip-atlas']) {
    const chrome = await fs.readFile(`templates/${id}/Chrome.tsx`, 'utf8')
    assert.doesNotMatch(
      chrome,
      /email\s*=\s*['"]|phone\s*=\s*['"]|address\s*=\s*['"][^'"]*[一-鿿]/,
      `${id}/Chrome.tsx 不得给联系字段写默认值`,
    )
    assert.doesNotMatch(chrome, /phone\s*\|\|\s*['"]/, `${id}/Chrome.tsx 不得用兜底号码顶替真实电话`)
  }
})

/* 页脚与首页数据条是全站每一页都会渲染的区域，审核员必看。
   这里写死 IATF 16949 / ISO 26262 / 零缺陷 之类的资质声明，
   等于替运营主体宣称没有证据的事实（AdSense 按「虚假陈述」处理，AGENTS.md 第 4 节也禁止）。
   允许保留的只有 JEDEC 接口标准号——那是公开标准，可由型号页核对。 */
const CERT_CLAIMS = ['IATF 16949', 'ISO 26262', 'ISO 9001', 'ISO 14001', 'ASIL', 'RoHS', 'REACH', 'AEC-Q100', '零缺陷', 'Automotive Certified']

/* 全站口径（不只页脚）：标准名可以出现在"要核对哪些文件"的语境里，
   但与主张性动词相邻时就成了本站/本厂的认证结论，必须有证书来源。
   与 scripts/verify-no-unsupported-cert.ts 使用同一套词表，那个脚本管数据库渲染出来的正文。
   只扫描字符串字面量：注释里讨论这些标准是允许的。 */
const CERT_STDS = ['AEC-Q100', 'AEC-Q200', 'IATF 16949', 'ISO 26262', 'ISO 9001', 'ISO 14001', 'ASIL', 'RoHS', 'REACH', 'PPAP']
const CERT_VERBS = ['认证', '通过', '符合', '遵循', '达到', '获得', '取得', '合格', '达标', 'certified', 'certification', 'qualified', 'compliant', 'adhere', 'đạt chuẩn', 'chứng nhận']
const CERT_HEDGES = ['通常', '一般', '需要', '需符合', '要求', '应当', '应确认', '是指', '划分', '不代替', '不代表', '不等于', '以原厂', '以型号',
  'usually', 'typically', 'generally', 'require', 'must', 'should', 'defines', 'specifies', 'by the manufacturer', 'per ordering code',
  'thông thường', 'yêu cầu', 'nhà sản xuất cấp', 'theo mã đặt hàng']
const NEAR = 20

function stringLiterals(text: string): string[] {
  return [...text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)].map((m) => m[2])
}

function certClaimsIn(literal: string): string[] {
  const found: string[] = []
  for (const std of CERT_STDS) {
    for (let at = literal.indexOf(std); at >= 0; at = literal.indexOf(std, at + std.length)) {
      const before = literal.slice(Math.max(0, at - NEAR), at).toLowerCase()
      const after = literal.slice(at + std.length, at + std.length + NEAR).toLowerCase()
      if (!CERT_VERBS.some((w) => before.includes(w) || after.includes(w))) continue
      const hedges = literal.slice(Math.max(0, at - 30), at + std.length + 30).toLowerCase()
      if (CERT_HEDGES.some((w) => hedges.includes(w))) continue
      found.push(std)
      break
    }
  }
  return found
}

test('对外文案不把标准名写成本站的认证结论', async () => {
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    for (const literal of stringLiterals(text)) {
      for (const std of certClaimsIn(literal)) hits.push(`${file}: ${std}`)
    }
  }
  assert.deepEqual(hits, [], '标准名只能作为核对项出现；「通过/符合/认证 + 标准名」需要证书来源')
})

test('全站页脚不写死无法核验的资质声明', async () => {
  for (const id of ['dark-tech', 'chip-atlas']) {
    const chrome = await fs.readFile(`templates/${id}/Chrome.tsx`, 'utf8')
    for (const needle of CERT_CLAIMS) {
      assert.ok(!chrome.includes(needle), `${id}/Chrome.tsx 页脚不应声明「${needle}」`)
    }
    assert.match(chrome, /JESD84-B51/, `${id}/Chrome.tsx 应保留可核对的接口标准`)
  }
})

test('首页数据条不宣称零缺陷与全检', async () => {
  const stats = await fs.readFile('templates/dark-tech/ThundersoftStats.tsx', 'utf8')
  const i18n = await fs.readFile('templates/dark-tech/i18n.tsx', 'utf8')
  const banned = ['零缺陷', 'Zero-Defect', '100% 全检', '100% Tested', '100% Kiểm tra', '2100 MB/s', '100+ 款']
  for (const needle of banned) {
    assert.ok(!stats.includes(needle), `ThundersoftStats.tsx 不得写死「${needle}」`)
    assert.ok(
      !i18n.split('\n').some((line) => line.includes('"stats.') && line.includes(needle)),
      `i18n 的 stats.* 文案不得残留「${needle}」`,
    )
  }
})

/* 缺资料时页面该说的是"我们能为你做什么"，而不是站内哪个岗位去补文件。
   对外公告内部岗位既无法核验，也把工程待办摆到了审核员面前。
   同口径的页面级体检见 scripts/verify-no-placeholder.ts。 */
test('对外文案不公告内部岗位与补件流程', async () => {
  const banned = ['资料管理员', '文档团队', 'document team', 'bộ phận tài liệu']
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    const lower = text.toLowerCase()
    for (const needle of banned) {
      if (lower.includes(needle.toLowerCase())) hits.push(`${file}: ${needle}`)
    }
  }
  assert.deepEqual(hits, [], '规格书缺失只说明「提交后我们会核对并发送」，不写内部岗位')
})

/* 社交图标曾经是假的：四个图标全部指向 /inquiry，点进去没有账号。
   真实账号未确认前不渲染，避免出现"点击无着落"的入口。 */
test('页脚不渲染没有真实账号的社交图标', async () => {
  for (const id of ['dark-tech', 'chip-atlas']) {
    const chrome = await fs.readFile(`templates/${id}/Chrome.tsx`, 'utf8')
    assert.ok(!chrome.includes('footer.social_all'), `${id}/Chrome.tsx 不得保留社媒汇总入口`)
    assert.ok(!/Bilibili|微博|Weibo/.test(chrome), `${id}/Chrome.tsx 不得写死社交账号名`)
  }
})

/* 关于页曾经用原型站的号码兜底（settings.phone 为空时显示 0755-8668-9888）。
   真实电话只能来自后台设置；没有号码就退回后台邮箱，两者都为空就不渲染该按钮。 */
test('关于页的联系方式只来自后台设置', async () => {
  const about = await fs.readFile('templates/dark-tech/About.tsx', 'utf8')
  assert.match(about, /settings\?\.phone\?\.trim\(\)/, 'About.tsx 的电话入口必须读后台设置')
  assert.match(about, /settings\?\.contactEmail\?\.trim\(\)/, 'About.tsx 的邮件入口必须读后台设置')
  assert.doesNotMatch(about, /tel:\s*[`'"\d]/, 'About.tsx 不得写死电话号码')
  const copy = await fs.readFile('templates/dark-tech/about-copy.ts', 'utf8')
  assert.doesNotMatch(copy, /\d{3,4}-\d{7,8}/, 'about-copy.ts 的中英越文案不得内置电话号码')
})

/* 真实邮箱写死进模板也会张冠李戴：后台改地址后前台仍指向旧邮箱，
   而审核员验证的正是页脚那一个 mailto。表单里的 name@company.com 是输入提示，不属于联系方式。 */
test('mailto 链接一律读后台设置，不写死邮箱地址', async () => {
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    for (const match of text.matchAll(/mailto:([^"'`\s<>]+)/g)) {
      if (/^[A-Za-z0-9._%+-]+@/.test(match[1])) hits.push(`${file}: mailto:${match[1]}`)
    }
  }
  assert.deepEqual(hits, [], '邮箱只能由后台站点设置（site_settings.contactEmail）提供')
})

/* 页脚原来印着两个互不相同的 ICP 备案号（11027407-1 与 20260108-1），
   都是原型稿残留，需求文档与后台都没有核发记录。备案号是主管部门出具的事实性登记号，
   印错等于伪造资质（AGENTS.md 第 4 节），也会让审核员在工信部系统里查不到主体。
   真实号码到位前应整条不渲染，所以这里禁止代码里再出现任何备案号字样。 */
test('代码里不写死无法核对的 ICP 备案号', async () => {
  const hits: string[] = []
  for (const {file, text} of await sources()) {
    if (/ICP\s*备|ICP No\.|京ICP/.test(text)) hits.push(file)
  }
  assert.deepEqual(hits, [], '备案号需由运营方提供后再上站，不得沿用原型稿数字')
})
