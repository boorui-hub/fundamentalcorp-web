import type {Metadata} from 'next'
import Link from 'next/link'
import {cms} from '@/lib/payload'
import {getServerLocale} from '@/lib/locale'
import {compareSpecs, COMPARE_RULE_VERSION, type CompareInput, type CompareResult} from '@/lib/spec-compare'
import {pageMetadata} from '@/lib/seo'

const description = '逐字段对比两个已发布的真实料号规格；仅展示规格事实与差异。'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  return {
    ...pageMetadata({title: '规格对比 · Specification Compare', description, path: '/compare', locale}),
    robots: {index: false, follow: true},
  }
}

type RawSearch = Record<string, string | string[] | undefined>
const pick = (params: RawSearch, key: string) => {
  const value = params[key]
  return (Array.isArray(value) ? value[0] : value)?.trim() || ''
}

async function loadPart(model: string): Promise<CompareInput | null> {
  if (!model) return null
  const payload = await cms()
  const {docs} = await payload.find({
    collection: 'products',
    overrideAccess: false,
    where: {
      and: [
        {modelNumber: {equals: model}},
        {publicationStatus: {equals: 'published'}},
        {isSample: {not_equals: true}},
        {specificationsConfirmed: {equals: true}},
        {recordType: {equals: 'model'}},
      ],
    },
    depth: 0,
    limit: 1,
  })
  const doc = docs[0]
  if (!doc) return null
  return {
    modelNumber: doc.modelNumber || doc.name,
    name: doc.name,
    category: doc.category,
    href: `/products/${doc.slug}`,
    specs: {
      capacity: doc.capacity, interface: doc.interface, protocol: doc.protocol,
      temperature: doc.temperature, package: doc.package, voltage: doc.voltage,
      dimensions: doc.dimensions, dataRate: doc.dataRate, nandFlash: doc.nandFlash,
    },
  }
}

const styles = `
.wrap{max-width:1040px;margin:0 auto;padding:56px 24px 80px;font-family:Arial,"Microsoft YaHei",sans-serif;color:#122D3A}
.kicker{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#075BC7;font-weight:700}
h1{font-size:34px;line-height:1.2;margin:10px 0 8px}
.sub{color:#526773;font-size:15px;line-height:1.7;max-width:720px}
form{display:flex;gap:12px;flex-wrap:wrap;margin:28px 0 12px}
input{flex:1;min-width:240px;padding:12px 14px;border:1px solid #CAD5D5;border-radius:4px;font-size:15px}
button{padding:12px 22px;background:#075BC7;color:#fff;border:0;border-radius:4px;font-size:15px;cursor:pointer}
.datalist{font-size:12px;color:#6b7781;margin:0 0 24px}
.table-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
table{width:100%;min-width:640px;border-collapse:collapse;background:#fff;font-size:14px}
th,td{padding:11px 12px;border-bottom:1px solid #dbe2e7;text-align:left;vertical-align:top}
thead th{background:#F0F3F1;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#526773}
td.label{font-weight:600;width:170px}
.match{color:#187d32;font-weight:700}
.differs{color:#b42323;font-weight:700}
.unknown{color:#6b7781;font-weight:700}
.mobile-verdict{display:none}
.basis{margin-top:22px;padding:16px 18px;background:#F0F3F1;border-left:3px solid #075BC7;font-size:13px;line-height:1.8;color:#334}
.basis ul{margin:8px 0 0;padding-left:20px}
.note{margin-top:20px;padding:14px 18px;border:1px solid #CAD5D5;border-radius:4px;font-size:14px;line-height:1.7}
a{color:#075BC7}
.links{margin-top:20px;display:flex;gap:18px;flex-wrap:wrap;font-size:14px}
@media(max-width:640px){h1{font-size:26px}table{font-size:12px}td.label{width:auto}.mobile-verdict{display:block;margin-top:4px;font-size:11px}}
`

function Table({result}: {result: CompareResult}) {
  const badge: Record<string, string> = {match: 'MATCH', differs: 'DIFFERS', unknown: 'UNKNOWN'}
  return (
    <>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Specification</th>
              <th>{result.a.modelNumber}</th>
              <th>{result.b.modelNumber}</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {result.fields.map((f) => (
              <tr key={f.key}>
                <td className="label">{f.label}<span className={`mobile-verdict ${f.verdict}`}>{badge[f.verdict]}</span></td>
                <td>{f.a}</td>
                <td>{f.b}</td>
                <td><span className={f.verdict}>{badge[f.verdict]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="basis">
        <strong>判定依据 · Basis ({result.ruleVersion})</strong>
        <ul>{result.basis.map((line, i) => <li key={i}>{line}</li>)}</ul>
      </div>
      <div className="links">
        <Link href={result.a.href}>查看 {result.a.modelNumber} 产品页 →</Link>
        <Link href={result.b.href}>查看 {result.b.modelNumber} 产品页 →</Link>
        <Link href="/inquiry">询价 / 索取样品 →</Link>
      </div>
    </>
  )
}

export default async function Page({searchParams}: {searchParams: Promise<RawSearch>}) {
  const params = await searchParams
  const a = pick(params, 'a')
  const b = pick(params, 'b')

  const payload = await cms()
  const {docs: options} = await payload.find({
    collection: 'products',
    overrideAccess: false,
    where: {
      and: [
        {publicationStatus: {equals: 'published'}},
        {isSample: {not_equals: true}},
        {specificationsConfirmed: {equals: true}},
        {recordType: {equals: 'model'}},
      ],
    },
    depth: 0,
    limit: 300,
    select: {modelNumber: true},
  })
  const modelNumbers = options.map((d) => d.modelNumber).filter((v): v is string => Boolean(v)).sort()

  let result: CompareResult | null = null
  let error = ''
  if (a && b) {
    const [partA, partB] = await Promise.all([loadPart(a), loadPart(b)])
    if (!partA || !partB) {
      error = `未收录或未确认参数的料号：${[!partA ? a : '', !partB ? b : ''].filter(Boolean).join(', ')}。请使用下方列表中的真实型号，或到选型中心提交料号由 FAE 核验。`
    } else {
      result = compareSpecs(partA, partB)
    }
  }

  return (
    <main className="wrap">
      <style dangerouslySetInnerHTML={{__html: styles}} />
      <p className="kicker">Engineering tools · 工程工具</p>
      <h1>规格对比 / Specification Compare</h1>
      <p className="sub">逐字段对比两个已发布、参数已确认的真实料号。仅展示规格事实与差异。判定版本 {COMPARE_RULE_VERSION}。</p>

      <form action="/compare" method="get">
        <input name="a" list="models" placeholder="料号 A，例如 F35SQA002G-WWT" defaultValue={a} required />
        <input name="b" list="models" placeholder="料号 B，例如 FS35ND04G-S2Y2QWFI000" defaultValue={b} required />
        <datalist id="models">{modelNumbers.map((m) => <option key={m} value={m} />)}</datalist>
        <button type="submit">对比 / Compare</button>
      </form>
      <p className="datalist">可选真实型号 {modelNumbers.length} 个 · 未收录型号请到 <Link href="/products/selection">选型中心</Link> 提交由 FAE 核验</p>

      {error && <div className="note">{error}</div>}
      {result && (
        <>
          {result.categoryDiffers && <div className="note">两个料号品类不同（{result.a.category} / {result.b.category}）；下表仅逐字段展示。</div>}
          <Table result={result} />
        </>
      )}
    </main>
  )
}
