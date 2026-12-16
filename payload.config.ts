import {SiteBuilder} from './globals/site-builder'
import {Teams,Series,Quotes,Samples,Orders,Payments,FollowUps,Campaigns,Expenses,BusinessFiles} from './collections/business'
import {Videos,Documents,DocumentRequests} from './collections/assets'
import {buildConfig} from 'payload'
import {postgresAdapter} from '@payloadcms/db-postgres'
import * as neonPg from '@neondatabase/serverless'
import {createCloudflareNeonPg} from './lib/cf-neon-pg'
import {lexicalEditor,EXPERIMENTAL_TableFeature} from '@payloadcms/richtext-lexical'
import {zhTranslations} from '@payloadcms/translations/languages/zh'
import path from 'node:path'
import {payloadSecret} from './lib/config'
import {Users,Leads,Products,Media,Applications,Analytics,Posts} from './collections'
import {CrossBrandParts,PartRecords,PartQueries} from './collections/selection'
import {CompetitorParts,CrossReferenceCandidates,PartMarketSignals} from './collections/cross-reference'
import {SiteSettings,ThemeConfig} from './globals'
import {applyLocalizedContentFields} from './lib/localized-fields'
/* localization 会把清单里的内容字段搬进 <collection>_locales 表；defaultLocale=en，
   因此 fallback:true 让未翻译的 vi 回落到 en（而不是中文）。见 lib/localized-fields.ts。 */
/* defaultEditorFeatures 不含表格，粘进来的 GFM 管道符只会变成纯文本段落，所以显式补上。 */
export default buildConfig({localization:{locales:['zh','en','vi'],defaultLocale:'en',fallback:true},secret:payloadSecret(process.env.PAYLOAD_SECRET,process.env.NODE_ENV),i18n:{fallbackLanguage:'zh',supportedLanguages:{zh:{dateFNSKey:'zh-CN',translations:zhTranslations}}},admin:{theme:'light',user:'users',importMap:{baseDir:path.resolve(process.cwd())},components:{graphics:{Logo:'/components/admin/AdminLogo#AdminLogo'},header:['/components/admin/AdminHeader#AdminHeader'],beforeNavLinks:['/components/admin/AdminLinks#AdminLinks'],views:{business:{Component:'/components/admin/BusinessView#BusinessView',path:'/business'},imageGuide:{Component:'/components/admin/ImageGuide#ImageGuide',path:'/image-guide'},dashboard:{Component:'/components/admin/Dashboard#Dashboard'},visitors:{Component:'/components/admin/VisitorsView#VisitorsView',path:'/visitors'},pipeline:{Component:'/components/admin/KanbanView#KanbanView',path:'/pipeline'},builder:{Component:'/components/admin/visual-builder/VisualBuilderView#VisualBuilderView',path:'/builder'}}}},collections:[Users,Teams,Leads,Products,CrossBrandParts,PartRecords,PartQueries,CompetitorParts,CrossReferenceCandidates,PartMarketSignals,Series,Media,Videos,Documents,DocumentRequests,Applications,Analytics,Quotes,Samples,Orders,Payments,FollowUps,Campaigns,Expenses,BusinessFiles,Posts],globals:[SiteSettings,ThemeConfig,SiteBuilder],editor:lexicalEditor({features:({defaultFeatures})=>[...defaultFeatures,EXPERIMENTAL_TableFeature()]}),db:postgresAdapter({pool:{connectionString:process.env.DATABASE_URI},push:process.env.PAYLOAD_PUSH==='1',...(process.env.CLOUDFLARE_WORKERS==='1'?{pg:createCloudflareNeonPg(neonPg as any) as any}:/neon\.tech/.test(process.env.DATABASE_URI||'')?{pg:neonPg as any}:{})}),typescript:{outputFile:path.resolve(process.cwd(),'payload-types.ts')}}).then(config=>(applyLocalizedContentFields(config),config))

