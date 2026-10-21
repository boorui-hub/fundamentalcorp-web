import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registrationSchema} from '../lib/registration'
const input={name:'测试人员',email:'Test@Example.com',password:'SecurePassword123!',confirmPassword:'SecurePassword123!',consent:true}
test('registration validates password and confirmation and strips privilege fields',()=>{const parsed=registrationSchema.parse({...input,role:'admin',approved:true});assert.equal(parsed.email,'test@example.com');assert.equal('role' in parsed,false);assert.equal('approved' in parsed,false);assert.equal(registrationSchema.safeParse({...input,confirmPassword:'different'}).success,false);assert.equal(registrationSchema.safeParse({...input,password:'short'}).success,false);assert.equal(registrationSchema.safeParse({...input,consent:false}).success,false)})
