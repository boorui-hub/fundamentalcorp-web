import {llmsFeed} from '@/lib/llms-feed'
export const dynamic='force-dynamic'

/* 默认英文出口：与站点默认语言（lib/locale.ts resolveSiteLocale）一致。
   中文快照见 /llms-zh.txt，英文备用地址见 /llms-en.txt。 */
export async function GET(){return llmsFeed('en')}