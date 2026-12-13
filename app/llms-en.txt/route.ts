import {llmsFeed} from '@/lib/llms-feed'
export const dynamic='force-dynamic'

/* 英文备用地址：与 /llms.txt 共用同一渲染路径与同一 locale，不存在第二份英文文案。 */
export async function GET(){return llmsFeed('en')}