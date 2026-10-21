import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
const {getPayload}=await import('payload');const {default:config}=await import('../payload.config');const p=await getPayload({config})
try{
 const existing=await p.findGlobal({slug:'site-builder',draft:true})
 if(existing.updatedAt){console.log('Existing page design preserved')}else{
  const {defaultLayout,defaultNavigation}=await import('../lib/builder')
  const theme=await p.findGlobal({slug:'theme-config'})
  await p.updateGlobal({slug:'site-builder',data:{enabled:theme.activeTemplate==='dark-tech',template:'inherit',customStyles:false,customNavigation:false,layout:defaultLayout as any,navigation:defaultNavigation,_status:'published'}})
  console.log('Initialized published page design with existing homepage layout')
 }
}finally{await p.destroy()}
process.exit(0)
