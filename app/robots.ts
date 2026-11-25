import type {MetadataRoute} from 'next'
import {publicOrigin} from '@/lib/seo'
/* 动态生成：配置 SITE_URL 后无需重新构建即可让 robots.txt 生效。
   未配置 SITE_URL（publicOrigin() 为空）时整站禁止抓取，避免预览环境被收录。 */
export const dynamic='force-dynamic'
export default function robots():MetadataRoute.Robots{const base=publicOrigin();return base?{rules:{userAgent:'*',allow:['/','/api/open/'],disallow:['/admin','/api/','/preview/']},sitemap:base+'/sitemap.xml',host:base}:{rules:{userAgent:'*',disallow:'/'}}}
