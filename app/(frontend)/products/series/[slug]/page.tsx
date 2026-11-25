import {getSiteTemplate} from '@/lib/site-template'
import {catalogBundle,documentsOfSeries,modelsOfSeries} from '@/lib/catalog-bundle'
import {notFound,redirect} from 'next/navigation'
import {pageMetadata,publicOrigin,breadcrumbSchema,itemListSchema,jsonLD} from '@/lib/seo'
import {getServerLocale} from '@/lib/locale'
import {breadcrumbLabels,notFoundTitle,seriesTitle} from '@/lib/page-copy'
import type {Series} from '@/payload-types'

const seriesOf = (lines: Series[], slug: string) => lines.find((line) => line.slug === slug)

export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params
  const locale=await getServerLocale()
  const line=seriesOf((await catalogBundle(locale)).series,slug)
  if(!line)return {title:notFoundTitle('series',locale),robots:{index:false}}
  return pageMetadata({title:seriesTitle(line.name,locale),description:line.summary||line.description||undefined,path:`/products/series/${line.slug}`,locale})
}

/* 原型里每条产品线一个页面：系列内容全部来自后台「产品系列」，型号行来自该系列下的已发布产品。 */
export default async function Page({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params
  const locale=await getServerLocale()
  const [{template}, bundle] = await Promise.all([getSiteTemplate(locale), catalogBundle(locale)])
  const line=seriesOf(bundle.series,slug)
  if(!line)notFound()
  const models=modelsOfSeries(line,bundle)
  const View=template.pages.Series
  // 未实现系列页的模板沿用型号详情页，参数表本来就是全系列同表展示。
  if(!View){
    const first=models.find((model)=>!model.isSample)||models[0]
    if(!first)notFound()
    return redirect(`/products/${first.slug}`)
  }
  const documents=documentsOfSeries(line,models,bundle)
  const base=publicOrigin()
  const labels=breadcrumbLabels(locale)
  const title=seriesTitle(line.name,locale)
  const path=`/products/series/${line.slug}`
  /* 系列页既是一层导航节点，也是该系列型号的集合页，两个都声明。 */
  const schema=base?[
   breadcrumbSchema(base,[
    {name:labels.home,path:'/'},
    {name:labels.products,path:'/products'},
    {name:title,path},
   ]),
   itemListSchema({base,path,name:title,items:models.map(model=>({name:model.name,path:`/products/${model.slug}`}))}),
  ]:null
  return <>
   {schema?.map((item,index)=><script key={index} type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLD(item)}}/>)}
   <View line={line} models={models} documents={documents}/>
  </>
}
