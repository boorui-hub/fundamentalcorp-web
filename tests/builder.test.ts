import {test} from 'node:test'
import assert from 'node:assert/strict'
import {safeSiteLink,selectBuilderRows,builderLeadPayload,isTrustedBuilderMessage} from '../lib/builder'
test('navigation URLs reject executable, protocol-relative and ambiguous targets',()=>{
 for(const value of ['/products','/products?q=ufs','#quality','https://example.com/specs'])assert.equal(safeSiteLink(value),true,value)
 for(const value of ['javascript:alert(1)','data:text/html,x','//evil.example','/\\evil.example','https://user:password@example.com',' /products','/new\nline','http://example.com'])assert.equal(safeSiteLink(value),false,value)
})

test('builder data source changes the rendered collection instead of only changing a label',()=>{
 const data={
  products:[{id:1,name:'UFS 产品',slug:'ufs',category:'UFS',description:'产品说明'}],
  applications:[{id:2,title:'汽车应用',slug:'automotive',industry:'automotive',description:'应用说明'}],
  news:[{id:3,title:'技术文章',slug:'article',summary:'文章摘要'}]
 }
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'products',dataSourceLimit:6})[0].href,'/products/ufs')
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'applications',dataSourceLimit:6})[0].href,'/applications/automotive')
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'posts',dataSourceLimit:6})[0].href,'/blog/article')
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'products',dataSourceCategory:'ufs',dataSourceLimit:6}).length,1)
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'products',dataSourceCategory:'emmc',dataSourceLimit:6}).length,0)
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'applications',dataSourceCategory:'emmc',dataSourceLimit:6}).length,1)
 assert.equal(selectBuilderRows(data,{dataSourceCollection:'posts',dataSourceLimit:1}).length,1)
})

test('builder lead form omits hidden fields and records estimated volume in the requirement',()=>{
 const form=new FormData()
 form.set('contactName','测试联系人')
 form.set('email','test@example.com')
 form.set('companyName','测试公司')
 form.set('application','industrial')
 form.set('requirement','需要宽温存储方案')
 form.set('estimatedVolume','10000')
 form.set('consent','on')
 const payload=builderLeadPayload(form,{showCompany:false,showApplication:false,showEstimatedVolume:true})
 assert.equal('companyName' in payload,false)
 assert.equal('application' in payload,false)
 assert.equal(payload.consent,true)
 assert.match(String(payload.requirement),/10000/)
 assert.match(String(payload.requirement),/需要宽温存储方案/)
 const withoutVolume=builderLeadPayload(form,{showCompany:true,showApplication:true,showEstimatedVolume:false})
 assert.equal(withoutVolume.companyName,'测试公司')
 assert.equal(withoutVolume.application,'industrial')
 assert.doesNotMatch(String(withoutVolume.requirement),/10000/)
 const withoutConsent=new FormData()
 for(const [key,value] of form.entries())withoutConsent.append(key,value)
 withoutConsent.delete('consent')
 assert.equal(builderLeadPayload(withoutConsent,{showCompany:true,showApplication:true,showEstimatedVolume:true}).consent,false)
})

test('builder preview messages require the expected origin and iframe window',()=>{
 const expectedOrigin='http://127.0.0.1:3100'
 const source={}
 const valid={origin:expectedOrigin,source,data:{type:'IC_BUILDER_SELECT_ELEMENT',blockIndex:1}}
 assert.equal(isTrustedBuilderMessage(valid,expectedOrigin,source),true)
 assert.equal(isTrustedBuilderMessage({...valid,origin:'https://evil.example'},expectedOrigin,source),false)
 assert.equal(isTrustedBuilderMessage({...valid,source:{}},expectedOrigin,source),false)
 assert.equal(isTrustedBuilderMessage({...valid,data:{type:'OTHER'}},expectedOrigin,source),false)
 assert.equal(isTrustedBuilderMessage({...valid,data:{...valid.data,blockIndex:2}},expectedOrigin,source,2),false)
 assert.equal(isTrustedBuilderMessage({...valid,data:{...valid.data,blockIndex:-1}},expectedOrigin,source,2),false)
 assert.equal(isTrustedBuilderMessage({...valid,data:{...valid.data,blockIndex:1.5}},expectedOrigin,source,2),false)
})
