import type {SiteTemplate} from './contracts'
import {templateID} from './catalog'
const loaders={'chip-atlas':()=>import('./chip-atlas'),default:()=>import('./default'),minimal:()=>import('./minimal'),'dark-tech':()=>import('./dark-tech')}
export async function resolveTemplate(requested:unknown):Promise<SiteTemplate>{return (await loaders[templateID(requested)]()).template}
