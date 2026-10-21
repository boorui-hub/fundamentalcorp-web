import Link from 'next/link'
export default function NotFound(){return <section className="page-content"><span className="eyebrow">404 / PAGE NOT FOUND</span><h1>这个页面暂时找不到。</h1><p>链接可能已更新，请返回产品中心继续浏览。</p><Link href="/products" className="text-link">浏览产品 →</Link></section>}
