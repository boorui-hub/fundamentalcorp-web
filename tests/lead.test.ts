import {test} from 'node:test'
import assert from 'node:assert/strict'
import {scoreLead,inquirySchema,richText} from '../lib/lead'
import {acceptRequest} from '../lib/request'
test('malformed and opaque origins are rejected without throwing',()=>{for(const origin of ['null','not-a-url'])assert.equal(acceptRequest(new Request('http://localhost:3000',{headers:{origin}}),'invalid-origin',10),false)})
test('same-origin check uses public host behind Next internal URL',()=>{assert.equal(acceptRequest(new Request('http://localhost:3000/api/lead',{headers:{host:'127.0.0.1:3000',origin:'http://127.0.0.1:3000'}}),'origin-test',10),true);assert.equal(acceptRequest(new Request('http://localhost:3000/api/lead',{headers:{host:'127.0.0.1:3000',origin:'https://external.example'}}),'origin-test',10),false)})
test('untrusted forwarded addresses cannot reset the rate limit',()=>{const prior=process.env.TRUST_PROXY_IP_HEADER;delete process.env.TRUST_PROXY_IP_HEADER;try{assert.equal(acceptRequest(new Request('http://localhost:3000/api/lead',{headers:{'x-forwarded-for':'192.0.2.1'}}),'spoofed-forwarded-test',1),true);assert.equal(acceptRequest(new Request('http://localhost:3000/api/lead',{headers:{'x-forwarded-for':'192.0.2.2'}}),'spoofed-forwarded-test',1),false)}finally{if(prior===undefined)delete process.env.TRUST_PROXY_IP_HEADER;else process.env.TRUST_PROXY_IP_HEADER=prior}})
test('BANT scores all four dimensions and handles rich text',()=>{assert.equal(scoreLead({contactName:'engineer',application:'industrial',requirement:richText('采购量 1000，Q1 量产')}),100);assert.equal(scoreLead({contactName:'客户',application:'consumer',requirement:'咨询存储'}),0)})
test('public input rejects absent consent and strips internal fields',()=>{const input={companyName:'测试企业',contactName:'测试',email:'test@example.com',application:'industrial',requirement:'这是用于验证的产品咨询需求',consent:true,submissionId:crypto.randomUUID(),status:'closed_won',bantScore:100};const result=inquirySchema.parse(input);assert.equal('status' in result,false);assert.equal('bantScore' in result,false);assert.equal(inquirySchema.safeParse({...input,consent:false}).success,false);assert.equal(inquirySchema.safeParse({...input,website:'bot'}).success,false)})
test('builder forms may omit company and application when those fields are hidden',()=>{
 const input={contactName:'测试',email:'test@example.com',requirement:'这是用于验证的产品咨询需求',consent:true,submissionId:crypto.randomUUID()}
 const result=inquirySchema.parse(input)
 assert.equal(result.companyName,undefined)
 assert.equal(result.application,undefined)
 assert.equal(inquirySchema.safeParse({...input,companyName:'A'}).success,false)
 assert.equal(inquirySchema.safeParse({...input,application:'unknown'}).success,false)
})
