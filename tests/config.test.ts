import {test} from 'node:test'
import assert from 'node:assert/strict'
import {payloadSecret} from '../lib/config'

test('production rejects missing, example, and short Payload secrets',()=>{
 for(const value of [undefined,'replace-with-a-long-random-secret-before-deployment','development-only-set-a-real-secret-before-deployment','short']){
  assert.throws(()=>payloadSecret(value,'production'),/PAYLOAD_SECRET/)
 }
 assert.equal(payloadSecret('a'.repeat(32),'production'),'a'.repeat(32))
 assert.equal(payloadSecret(undefined,'development'),'development-only-set-a-real-secret-before-deployment')
})
