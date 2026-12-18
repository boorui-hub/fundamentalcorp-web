import type {Metadata} from 'next'
import Link from 'next/link'
import {getServerLocale} from '@/lib/locale'
import {pageMetadata} from '@/lib/seo'
import {crossReferenceCopy, type CrossReferenceCopy} from '@/lib/cross-reference-copy'
import {
  CROSS_REFERENCE_RULE_VERSION,
  type BenchmarkView,
  type CandidateView,
  type FieldView,
  type PublicCompetitorView,
  type PublicOwnProductView,
  type SearchResponse,
} from '@/lib/cross-reference-search'
import {searchCrossReference} from '@/lib/cross-reference-data'

type RawSearch = Record<string, string | string[] | undefined>
const pick = (params: RawSearch, key: string) => {
  const value = params[key]
  return (Array.isArray(value) ? value[0] : value)?.trim() || ''
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const copy = crossReferenceCopy(locale)
  return {
    ...pageMetadata({title: copy.title, description: copy.description, path: '/alternatives', locale}),
    robots: {index: false, follow: true},
  }
}

const styles = `
.crx-wrap{max-width:1080px;margin:0 auto;padding:56px 24px 80px;font-family:Arial,"Microsoft YaHei",sans-serif;color:#122D3A}
.crx-kicker{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#075BC7;font-weight:700;margin:0}
.crx-wrap h1{font-size:34px;line-height:1.2;margin:10px 0 10px}
.crx-sub{color:#526773;font-size:15px;line-height:1.7;max-width:780px;margin:0}
.crx-brand{margin:12px 0 0;font-size:13px;font-weight:700;color:#075BC7}
.crx-form{display:flex;gap:12px;flex-wrap:wrap;margin:26px 0 8px}
.crx-input{flex:1;min-width:220px;padding:12px 14px;border:1px solid #CAD5D5;border-radius:4px;font-size:15px}
.crx-button{padding:12px 22px;background:#075BC7;color:#fff;border:0;border-radius:4px;font-size:15px;cursor:pointer}
.crx-hint{font-size:12px;color:#6b7781;margin:0 0 22px;line-height:1.6}
.crx-disclaimer{margin:0 0 24px;padding:14px 18px;border:1px solid #CAD5D5;border-left:3px solid #075BC7;border-radius:4px;font-size:13px;line-height:1.7;background:#F5F8FC}
.crx-notice{margin:0 0 18px;font-size:13px;font-weight:700;color:#8a4b00}
.crx-card{border:1px solid #dbe2e7;border-radius:6px;padding:18px 20px;margin:0 0 18px;background:#fff;min-width:0}
.crx-card h2{font-size:18px;margin:0 0 4px}
.crx-card h3{font-size:16px;margin:0 0 4px}
.crx-meta{font-size:13px;color:#526773;margin:2px 0;line-height:1.6;overflow-wrap:anywhere}
.crx-warning{margin:10px 0;padding:9px 12px;border-left:3px solid #b42323;background:#FDF1F1;color:#8a1c1c;font-size:13px;font-weight:700;line-height:1.6}
.crx-historical{margin:10px 0;padding:9px 12px;border-left:3px solid #b26a00;background:#FFF6E5;color:#7a4700;font-size:13px;font-weight:700;line-height:1.6}
.crx-summary{font-size:13px;font-weight:700;margin:8px 0 2px}
.crx-table-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;margin:12px 0}
.crx-table{width:100%;min-width:560px;border-collapse:collapse;font-size:13px}
.crx-table th,.crx-table td{padding:9px 10px;border-bottom:1px solid #dbe2e7;text-align:left;vertical-align:top;overflow-wrap:anywhere}
.crx-table thead th{background:#F0F3F1;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#526773}
.crx-match{color:#187d32;font-weight:700}
.crx-differs{color:#b42323;font-weight:700}
.crx-unknown{color:#6b7781;font-weight:700}
.crx-links{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;margin-top:10px}
.crx-wrap a{color:#075BC7}
.crx-rule{margin-top:26px;font-size:12px;color:#6b7781;line-height:1.6}
.crx-empty-note{margin:18px 0;font-size:14px;line-height:1.7;color:#334}
@media(max-width:640px){.crx-wrap{padding:36px 16px 64px}.crx-wrap h1{font-size:25px}.crx-card{padding:14px}.crx-table{font-size:12px}}
`

const display = (value: string, copy: CrossReferenceCopy) => (value.trim() ? value : copy.emptyValue)
const verdictClass = (verdict: FieldView['verdict']) => `crx-${verdict}`

function SpecTable({
  fields,
  leftHeader,
  rightHeader,
  leftValue,
  rightValue,
  copy,
}: {
  fields: FieldView[]
  leftHeader: string
  rightHeader: string
  leftValue: (field: FieldView) => string
  rightValue: (field: FieldView) => string
  copy: CrossReferenceCopy
}) {
  return (
    <div className="crx-table-scroll">
      <table className="crx-table">
        <thead>
          <tr>
            <th>{copy.fieldColumn}</th>
            <th>{leftHeader}</th>
            <th>{rightHeader}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.key}>
              <td>{copy.fieldLabels[field.key] ?? field.key}</td>
              <td>{display(leftValue(field), copy)}</td>
              <td>
                {display(rightValue(field), copy)}
                <div className={verdictClass(field.verdict)}>{copy.verdictLabels[field.verdict]}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CompareNotes({
  reviewStatus,
  summary,
  differences,
  unknowns,
  note,
  copy,
}: {
  reviewStatus: CandidateView['reviewStatus']
  summary: CandidateView['summary']
  differences: string[]
  unknowns: string[]
  note: string
  copy: CrossReferenceCopy
}) {
  const label = (key: string) => copy.fieldLabels[key] ?? key
  return (
    <>
      <p className="crx-meta">
        {copy.reviewStatusLabel}: {copy.reviewLabels[reviewStatus] ?? reviewStatus}
      </p>
      <p className="crx-summary">
        {copy.matchSummaryLabel}: {copy.summaryLabels[summary] ?? summary}
      </p>
      {differences.length > 0 && (
        <p className="crx-meta">
          <span className="crx-differs">{copy.differencesLabel}:</span> {differences.map(label).join(', ')}
        </p>
      )}
      {unknowns.length > 0 && (
        <p className="crx-meta">
          <span className="crx-unknown">{copy.unknownsLabel}:</span> {unknowns.map(label).join(', ')}
        </p>
      )}
      {note ? <p className="crx-meta">{note}</p> : null}
    </>
  )
}

function CompetitorCard({competitor, copy}: {competitor: PublicCompetitorView; copy: CrossReferenceCopy}) {
  return (
    <section className="crx-card">
      <h2>
        {copy.competitorLabel}: {competitor.modelNumber}
      </h2>
      <p className="crx-meta">
        {competitor.brand} · {competitor.category}
      </p>
      {competitor.eol && (
        <div className="crx-warning">
          {copy.lifecycleLabel}: {copy.lifecycleLabels[competitor.lifecycle] ?? competitor.lifecycle}
        </div>
      )}
      {competitor.historical && (
        <div className="crx-historical">
          {copy.historicalLabel}: {copy.historicalLabels[competitor.historicalStatus] ?? competitor.historicalStatus} ·{' '}
          {copy.lifecycleLabel}: {copy.lifecycleLabels[competitor.lifecycle] ?? competitor.lifecycle}
        </div>
      )}
      {!competitor.eol && !competitor.historical && (
        <p className="crx-meta">
          {copy.lifecycleLabel}: {copy.lifecycleLabels[competitor.lifecycle] ?? competitor.lifecycle} · {copy.historicalLabel}:{' '}
          {copy.historicalLabels[competitor.historicalStatus] ?? competitor.historicalStatus}
        </p>
      )}
      <div className="crx-table-scroll">
        <table className="crx-table">
          <tbody>
            {(Object.keys(copy.fieldLabels) as string[])
              .filter((key) => key in competitor.specs)
              .map((key) => (
                <tr key={key}>
                  <td>{copy.fieldLabels[key]}</td>
                  <td>{display(competitor.specs[key as keyof typeof competitor.specs] ?? '', copy)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="crx-meta">
        {copy.sourceLabel}: {competitor.source.name}
      </p>
      <p className="crx-meta">
        {copy.sourceUrlLabel}:{' '}
        <a href={competitor.source.url} target="_blank" rel="noopener noreferrer nofollow">
          {competitor.source.url}
        </a>
      </p>
      <p className="crx-meta">
        {copy.documentVersionLabel}: {display(competitor.source.documentVersion, copy)} · {copy.collectedAtLabel}:{' '}
        {display(competitor.source.collectedAt, copy)} · {copy.verifiedAtLabel}: {display(competitor.source.verifiedAt, copy)}
      </p>
    </section>
  )
}

function OwnProductLinks({product, copy}: {product: PublicOwnProductView; copy: CrossReferenceCopy}) {
  return (
    <div className="crx-links">
      {product.href ? <Link href={product.href}>{copy.productPageLink}</Link> : null}
      <Link href={`/inquiry?model=${encodeURIComponent(product.modelNumber)}`}>{copy.inquiryLink}</Link>
    </div>
  )
}

function CandidateCard({candidate, copy}: {candidate: CandidateView; copy: CrossReferenceCopy}) {
  return (
    <section className="crx-card">
      <h3>{candidate.ownProduct.modelNumber}</h3>
      <p className="crx-meta">
        {candidate.ownProduct.name} · {candidate.ownProduct.category}
      </p>
      <CompareNotes
        reviewStatus={candidate.reviewStatus}
        summary={candidate.summary}
        differences={candidate.differences}
        unknowns={candidate.unknowns}
        note={candidate.note}
        copy={copy}
      />
      <SpecTable
        fields={candidate.fields}
        leftHeader={copy.targetColumn}
        rightHeader={copy.candidateColumn}
        leftValue={(field) => field.targetValue}
        rightValue={(field) => field.candidateValue}
        copy={copy}
      />
      {candidate.ownProduct.datasheets.length > 0 && (
        <p className="crx-meta">
          {copy.datasheetLabel}:{' '}
          {candidate.ownProduct.datasheets.map((doc, index) => (
            <span key={`${doc.url}-${index}`}>
              {index > 0 ? ' · ' : ''}
              <a href={doc.url} target="_blank" rel="noopener noreferrer">
                {doc.title}
              </a>
            </span>
          ))}
        </p>
      )}
      <OwnProductLinks product={candidate.ownProduct} copy={copy} />
    </section>
  )
}

function BenchmarkCard({benchmark, ownProduct, copy}: {benchmark: BenchmarkView; ownProduct: PublicOwnProductView; copy: CrossReferenceCopy}) {
  return (
    <section className="crx-card">
      <h3>
        {copy.competitorLabel}: {benchmark.competitor.modelNumber}
      </h3>
      <p className="crx-meta">
        {benchmark.competitor.brand} · {benchmark.competitor.category}
      </p>
      {benchmark.competitor.eol && (
        <div className="crx-warning">
          {copy.lifecycleLabel}: {copy.lifecycleLabels[benchmark.competitor.lifecycle] ?? benchmark.competitor.lifecycle}
        </div>
      )}
      {benchmark.competitor.historical && (
        <div className="crx-historical">
          {copy.historicalLabel}: {copy.historicalLabels[benchmark.competitor.historicalStatus] ?? benchmark.competitor.historicalStatus} ·{' '}
          {copy.lifecycleLabel}: {copy.lifecycleLabels[benchmark.competitor.lifecycle] ?? benchmark.competitor.lifecycle}
        </div>
      )}
      <CompareNotes
        reviewStatus={benchmark.reviewStatus}
        summary={benchmark.summary}
        differences={benchmark.differences}
        unknowns={benchmark.unknowns}
        note={benchmark.note}
        copy={copy}
      />
      <SpecTable
        fields={benchmark.fields}
        leftHeader={copy.ownProductLabel}
        rightHeader={copy.competitorLabel}
        leftValue={(field) => field.candidateValue}
        rightValue={(field) => field.targetValue}
        copy={copy}
      />
      <p className="crx-meta">
        {copy.sourceLabel}: {benchmark.competitor.source.name} · {copy.sourceUrlLabel}:{' '}
        <a href={benchmark.competitor.source.url} target="_blank" rel="noopener noreferrer nofollow">
          {benchmark.competitor.source.url}
        </a>
      </p>
      <p className="crx-meta">
        {copy.documentVersionLabel}: {display(benchmark.competitor.source.documentVersion, copy)} · {copy.collectedAtLabel}:{' '}
        {display(benchmark.competitor.source.collectedAt, copy)} · {copy.verifiedAtLabel}:{' '}
        {display(benchmark.competitor.source.verifiedAt, copy)}
      </p>
      <OwnProductLinks product={ownProduct} copy={copy} />
    </section>
  )
}

function Results({result, copy}: {result: SearchResponse; copy: CrossReferenceCopy}) {
  if (result.status === 'empty') return null
  if (result.status === 'not_found') {
    return (
      <section className="crx-card">
        <h2>{copy.notFoundTitle}</h2>
        <p className="crx-empty-note">{copy.notFoundBody}</p>
        <div className="crx-links">
          <Link href={`/inquiry?model=${encodeURIComponent(result.query)}`}>{copy.inquiryLink}</Link>
        </div>
      </section>
    )
  }
  if (result.direction === 'competitor-to-own') {
    return (
      <>
        <p className="crx-notice">{copy.candidateNotice}</p>
        <CompetitorCard competitor={result.competitor} copy={copy} />
        <h2>{copy.candidatesTitle}</h2>
        {result.candidates.length === 0 ? (
          <div className="crx-card">
            <p className="crx-empty-note">{copy.noCandidates}</p>
            <div className="crx-links">
              <Link href={`/inquiry?model=${encodeURIComponent(result.competitor.modelNumber)}`}>{copy.inquiryLink}</Link>
            </div>
          </div>
        ) : (
          result.candidates.map((candidate, index) => (
            <CandidateCard key={`${candidate.relationId ?? 'candidate'}-${index}`} candidate={candidate} copy={copy} />
          ))
        )}
      </>
    )
  }
  return (
    <>
      <p className="crx-notice">{copy.candidateNotice}</p>
      <section className="crx-card">
        <h2>
          {copy.ownProductLabel}: {result.ownProduct.modelNumber}
        </h2>
        <p className="crx-meta">
          {result.ownProduct.name} · {result.ownProduct.category}
        </p>
        {result.ownProduct.datasheets.length > 0 && (
          <p className="crx-meta">
            {copy.datasheetLabel}:{' '}
            {result.ownProduct.datasheets.map((doc, index) => (
              <span key={`${doc.url}-${index}`}>
                {index > 0 ? ' · ' : ''}
                <a href={doc.url} target="_blank" rel="noopener noreferrer">
                  {doc.title}
                </a>
              </span>
            ))}
          </p>
        )}
        <OwnProductLinks product={result.ownProduct} copy={copy} />
      </section>
      <h2>{copy.benchmarksTitle}</h2>
      {result.benchmarks.length === 0 ? (
        <div className="crx-card">
          <p className="crx-empty-note">{copy.noCandidates}</p>
          <div className="crx-links">
            <Link href={`/inquiry?model=${encodeURIComponent(result.ownProduct.modelNumber)}`}>{copy.inquiryLink}</Link>
          </div>
        </div>
      ) : (
        result.benchmarks.map((benchmark, index) => (
          <BenchmarkCard
            key={`${benchmark.competitor.modelNumber}-${index}`}
            benchmark={benchmark}
            ownProduct={result.ownProduct}
            copy={copy}
          />
        ))
      )}
    </>
  )
}

export default async function Page({searchParams}: {searchParams: Promise<RawSearch>}) {
  const params = await searchParams
  const q = pick(params, 'q').slice(0, 160)
  const rawDirection = pick(params, 'direction')
  const direction = rawDirection === 'competitor-to-own' || rawDirection === 'own-to-competitor' ? rawDirection : null
  const rawBrand = pick(params, 'brand')
  const brand = ['Samsung', 'SK hynix', 'Micron'].find((item) => item.toLowerCase() === rawBrand.toLowerCase()) || ''
  const locale = await getServerLocale()
  const copy = crossReferenceCopy(locale)

  let result: SearchResponse = {status: 'empty', direction: 'none', query: '', ruleVersion: CROSS_REFERENCE_RULE_VERSION}
  if (q) {
    try {
      result = await searchCrossReference(q, direction)
    } catch (error) {
      console.error('Alternative search page query failed', error)
      result = {status: 'not_found', direction: 'none', query: q, ruleVersion: CROSS_REFERENCE_RULE_VERSION}
    }
  }

  return (
    <main className="crx-wrap">
      <style dangerouslySetInnerHTML={{__html: styles}} />
      <p className="crx-kicker">{copy.kicker}</p>
      <h1>{copy.title}</h1>
      {brand ? (
        <p className="crx-brand">
          {locale === 'zh'
            ? `品牌专项：${brand} 料号查询`
            : `Brand focus: ${brand} part number lookup`}
        </p>
      ) : null}
      <p className="crx-sub">{copy.subtitle}</p>
      <form className="crx-form" action="/alternatives" method="get">
        <input className="crx-input" name="q" placeholder={copy.searchPlaceholder} defaultValue={q} maxLength={160} />
        {brand ? <input type="hidden" name="brand" value={brand} /> : null}
        <button className="crx-button" type="submit">
          {copy.searchButton}
        </button>
      </form>
      <p className="crx-hint">{copy.directionHint}</p>
      <div className="crx-disclaimer">{copy.disclaimer}</div>
      <Results result={result} copy={copy} />
      <p className="crx-rule">
        {copy.ruleVersionLabel}: {CROSS_REFERENCE_RULE_VERSION}
      </p>
    </main>
  )
}
