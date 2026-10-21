import Link from 'next/link'
import GenericHome from '@/components/builder/GenericHome'
import Image from 'next/image'
import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
export default function Home(props:ComponentProps<TemplatePages['Home']>){const {settings,products,news}=props;if(props.builder?.enabled)return <GenericHome {...props}/>;
 return <><section className="minimal-hero page-content"><div><span className="eyebrow">IC / EMBEDDED STORAGE</span><h1>存储选型，<br/>从需求开始。</h1><p>{settings.tagline||'为设备选择可靠的嵌入式存储方案。'}</p><Link className="gold-button" href="/products">浏览产品 →</Link><Link className="text-link" href="/inquiry">讨论项目需求 →</Link></div><Image src="/images/chip.png" width={1400} height={1200} alt="嵌入式存储芯片示意" priority/></section>
 <section className="page-content minimal-products"><div className="section-heading"><div><span className="eyebrow">PRODUCTS</span><h2>找到适合项目的产品。</h2></div><Link href="/products" className="text-link">全部产品 →</Link></div><div className="catalog-grid">{products.slice(0,6).map(product=><article className="catalog-item" key={product.id}><span className="eyebrow">{product.category}</span><h3><Link href={`/products/${product.slug}`}>{product.name}</Link></h3><p>{product.tagline||product.description}</p><Link href={`/products/${product.slug}`} className="text-link">查看规格 →</Link>{product.isSample&&<p className="sample-note">产品系列示例 · 规格待企业确认</p>}</article>)}</div>{!products.length&&<p>产品资料整理中，<Link href="/inquiry">联系选型咨询</Link>。</p>}</section>
 <section className="page-content"><div className="section-heading"><h2>技术与应用洞察</h2><Link href="/blog" className="text-link">全部内容 →</Link></div><div className="news-grid">{news.map(article=><article className="news-story" key={article.id}><span className="eyebrow">{article.category}</span><h3><Link href={`/blog/${article.slug}`}>{article.title}</Link></h3><p>{article.summary}</p>{article.isSample&&<small>技术内容示例</small>}</article>)}</div></section><section className="contact-strip"><h2>把项目需求，交给专业沟通。</h2><Link href="/inquiry" className="white-button">咨询产品与样品 →</Link></section></>
}

