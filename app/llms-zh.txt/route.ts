import {llmsFeed} from '@/lib/llms-feed'
export const dynamic='force-dynamic'

/* 中文出口：保留 /llms.txt 原有的中文快照内容，供中文检索与引用使用。 */
export async function GET(){return llmsFeed('zh')}