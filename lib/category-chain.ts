import {siteBuilder} from './site-builder'
import type {SiteLocale} from './locale'

export type Crumb = {label:string; href?:string}

/* 站点导航的父子关系是「父行内嵌 children 数组」，不是子行带 parent_id 的邻接表，
   所以父级链只能从根往下 DFS 把路径带回来，没法像 SQL 那样从叶子递归向上跳。 */
type TreeNode = {label:string; url:string; children?:TreeNode[]|null}

export function findTrail(nodes:TreeNode[], match:(node:TreeNode)=>boolean, path:TreeNode[]=[]):TreeNode[]|null {
  for(const node of nodes) {
    const trail=[...path,node]
    if(match(node)) return trail
    const deeper=node.children?findTrail(node.children,match,trail):null
    if(deeper) return deeper
  }
  return null
}

const normalize=(url:string)=>url.replace(/\/+$/,'')||'/'

/* url 命中列表页时返回它的全部祖先（含自身），供面包屑逐级渲染；
   导航关掉了自定义或没命中就返回空数组，由调用方退回单层面包屑。 */
export async function trailForUrl(url:string,locale?:SiteLocale):Promise<Crumb[]> {
  const {builder}=await siteBuilder(locale)
  const nodes=(builder?.customNavigation?builder.navigation:undefined) as TreeNode[]|undefined
  if(!nodes) return []
  const target=normalize(url)
  const trail=findTrail(nodes,node=>normalize(node.url)===target)
  return trail?trail.map(node=>({label:node.label,href:node.url})):[]
}
