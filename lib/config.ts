const developmentSecret='development-only-set-a-real-secret-before-deployment'
const exampleSecret='replace-with-a-long-random-secret-before-deployment'

export function payloadSecret(value:string|undefined,environment:string|undefined){
 if(environment==='production'&&(!value||value.length<32||value===exampleSecret||value===developmentSecret)){
  throw new Error('Production requires a unique PAYLOAD_SECRET of at least 32 characters.')
 }
 return value||developmentSecret
}
