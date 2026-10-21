import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import {templateID} from '../templates/catalog'
test('template selection only resolves installed IDs, including legacy and hostile values',()=>{
 assert.equal(templateID('chip-atlas'),'chip-atlas');assert.equal(templateID('dark-tech'),'dark-tech');assert.equal(templateID('minimal'),'minimal');assert.equal(templateID('default'),'default')
 for(const input of ['automotive','../../payload.config',null,undefined,'https://example.com/template'])assert.equal(templateID(input),'default')
})
test('template modules do not import CMS clients, admin code, or sibling templates',async()=>{
 for(const id of ['default','minimal','dark-tech','chip-atlas'])for(const file of await fs.readdir(`templates/${id}`)){
  const source=await fs.readFile(`templates/${id}/${file}`,'utf8')
  assert.doesNotMatch(source,/(?:from|import)\s*['"][^'"]*(?:lib\/(?:payload|site-data)|payload.config|collections|migrations|components\/admin|\.\.\/(?:default|minimal))/i,`${id}/${file}`)
 }
})

