import config from '@payload-config'
import {RootLayout,handleServerFunctions} from '@payloadcms/next/layouts'
import type {ServerFunctionClient} from 'payload'
import {importMap} from './admin/importMap'
import '@payloadcms/next/css'
import '@/components/admin/admin.css'
import '@/components/admin/atlas-admin.css'
import '@/components/admin/content-studio.css'
import '@/components/admin/datacenter.css'
const serverFunction:ServerFunctionClient=async(args)=>{'use server';return handleServerFunctions({...args,config,importMap})}
export default function Layout({children}:{children:React.ReactNode}){return <RootLayout config={config} importMap={importMap} serverFunction={serverFunction}>{children}</RootLayout>}
