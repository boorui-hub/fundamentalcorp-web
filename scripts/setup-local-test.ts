import nextEnv from '@next/env'
import fs from 'node:fs/promises'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload'),{default:config}=await import('../payload.config')
const p=await getPayload({config});const email='local-test-admin@example.invalid',password=crypto.randomUUID()+crypto.randomUUID()+'Aa1!'
try{const existing=(await p.find({collection:'users',where:{email:{equals:email}},limit:1})).docs[0];if(existing)throw new Error('Local test account already exists; keep its existing configuration');await p.create({collection:'users',data:{email,password,name:'本地测试管理员',role:'admin',approved:true}});await fs.appendFile('.env.local',`\nLOCAL_TEST_AUTO_LOGIN=true\nLOCAL_TEST_EMAIL=${email}\nLOCAL_TEST_PASSWORD=${password}\n`);console.log('Local test admin configured; credentials stored only in .env.local')}finally{await p.destroy()}
process.exit(0)
