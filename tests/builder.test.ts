import {test} from 'node:test'
import assert from 'node:assert/strict'
import {safeSiteLink} from '../lib/builder'
test('navigation URLs reject executable, protocol-relative and ambiguous targets',()=>{
 for(const value of ['/products','/products?q=ufs','#quality','https://example.com/specs'])assert.equal(safeSiteLink(value),true,value)
 for(const value of ['javascript:alert(1)','data:text/html,x','//evil.example','/\\evil.example','https://user:password@example.com',' /products','/new\nline','http://example.com'])assert.equal(safeSiteLink(value),false,value)
})
