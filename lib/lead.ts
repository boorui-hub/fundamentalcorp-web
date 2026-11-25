import {attributionSchema} from './attribution'
import { z } from 'zod'
export const applications = ['automotive','industrial','security','medical','consumer'] as const
export const statuses = ['new','contacted','tech_review','quoted','sampling','closed_won','closed_lost'] as const
export const statusLabels: Record<string,string> = {new:'新线索',contacted:'已联系',tech_review:'技术评估',quoted:'已报价',sampling:'送样测试',closed_won:'已成交',closed_lost:'已流失'}
export const applicationLabels: Record<string,string> = {automotive:'汽车电子',industrial:'工业控制',security:'安防监控',medical:'医疗设备',consumer:'消费电子'}
export function plainText(value: unknown): string { if(typeof value==='string')return value; if(Array.isArray(value))return value.map(plainText).join(' '); if(value&&typeof value==='object')return Object.entries(value).filter(([k])=>k==='text'||k==='children'||k==='root').map(([,v])=>plainText(v)).join(' '); return '' }
export function scoreLead(data: {requirement?:unknown;contactName?:string;application?:string}) {const text=plainText(data.requirement);return (/budget|quantity|采购量/i.test(text)?25:0)+(/engineer|CTO|purchasing/i.test(`${data.contactName} ${text}`)?25:0)+(['automotive','industrial','medical'].includes(data.application||'')?25:0)+(/Q1|量产|production/i.test(text)?25:0)}
export const inquirySchema=z.object({companyName:z.string().trim().min(2).max(120).nullable().optional(),contactName:z.string().trim().min(1).max(80),email:z.email().max(180),phone:z.string().max(40).optional(),application:z.enum(applications).nullable().optional(),requirement:z.string().trim().min(10).max(5000),consent:z.literal(true),website:z.string().max(0).optional(),submissionId:z.uuid(),scenario:z.string().max(160).optional(),productId:z.string().regex(/^\d*$/).optional(),document:z.string().regex(/^\d*$/).optional(),utmSource:z.string().max(100).optional(),attribution:attributionSchema.optional()})
export function richText(text:string){return {root:{type:'root',children:[{type:'paragraph',version:1,children:[{type:'text',text,version:1,format:0,detail:0,mode:'normal',style:''}],direction:null,format:'',indent:0}],direction:null,format:'' as const,indent:0,version:1}}}

