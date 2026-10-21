import {siteContext} from './site-data'
import {resolveTemplate} from '@/templates/registry'
import {siteBuilder} from './site-builder'
import type {SiteLocale} from './locale'
export async function getSiteTemplate(locale?:SiteLocale){const [site,design]=await Promise.all([siteContext(locale),siteBuilder(locale)]);return {...site,...design,template:await resolveTemplate(design.builder.template&&design.builder.template!=='inherit'?design.builder.template:site.theme.activeTemplate)}}
