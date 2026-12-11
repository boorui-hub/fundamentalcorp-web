export function versionedHeroAsset(url:string,version:string):string {
 if(/[?&]v=/.test(url))return url
 return `${url}${url.includes('?')?'&':'?'}v=${version}`
}

export function validHeroVideo(value:unknown):boolean {
 if(value==null||value==='')return true
 if(typeof value!=='string'||value.length>1000)return false
 if(/^\/(?!\/)[a-zA-Z0-9_./-]+\.mp4$/i.test(value)&&!value.includes('..'))return true
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&u.pathname.toLowerCase().endsWith('.mp4')}catch{return false}
}
