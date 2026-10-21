'use client'
export default function ErrorPage({reset}:{reset:()=>void}){return <section className="page-content"><h1>内容暂时无法加载。</h1><p>请稍后重试。如果问题持续，请检查服务和数据库连接。</p><button onClick={reset} className="gold-button">重新加载</button></section>}
