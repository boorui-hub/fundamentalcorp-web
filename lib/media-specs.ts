export const imageSpecs={
 heroDesktop:{label:'首页桌面封面',width:1920,height:1080},
 heroMobile:{label:'首页手机封面',width:900,height:1200},
 product:{label:'产品 / 系列主图',width:1200,height:1200},
 technology:{label:'3D 展示静态替代图',width:1200,height:1200},
 sceneCard:{label:'应用列表卡片',width:1200,height:900},
 sceneHero:{label:'应用详情 / 首页场景大图',width:1920,height:1080},
 news:{label:'文章封面 / 正文配图',width:1600,height:900},
 company:{label:'关于我们配图',width:1600,height:1000},
 social:{label:'搜索 / 社交分享图',width:1200,height:630},
} as const
export type ImagePurpose=keyof typeof imageSpecs
export function imageRequirement(purpose:ImagePurpose){const s=imageSpecs[purpose];return `${s.label}：${s.width} × ${s.height} px。可上传更大同等比例图片，比例误差不超过 2%；JPG / PNG / WebP，最大 10 MB。`}
export function checkImage(purpose:string,width:number,height:number){
 const s=imageSpecs[purpose as ImagePurpose];if(!s)return true
 if(width<s.width||height<s.height)return `分辨率不足。${imageRequirement(purpose as ImagePurpose)}`
 if(Math.abs(width/height-s.width/s.height)/(s.width/s.height)>.02)return `图片比例不符。${imageRequirement(purpose as ImagePurpose)}`
 return true
}
