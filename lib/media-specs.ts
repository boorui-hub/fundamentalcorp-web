export const imageSpecs={
 heroDesktop:{label:'首页桌面封面',width:1920,height:1080},
 // 21:9 宽幅：超宽窗口下 object-cover 不会裁掉画面主体，故与 16:9 并列为两种首页封面规格。
 heroDesktopWide:{label:'首页桌面宽幅封面 (21:9)',width:2560,height:1080},
 heroMobile:{label:'首页手机封面',width:900,height:1200},
 product:{label:'产品 / 系列主图',width:1200,height:1200},
 technology:{label:'3D 展示静态替代图',width:1200,height:1200},
 // 架构蓝图面板用 object-contain 整幅展示，横向母版（如 4:3 的封装爆炸图）不会被裁掉，
 // 因此与方形并列为两种允许规格；旧素材 tech-chip-exploded.png 是 3:2，当年只能标 legacy 绕过校验。
 technologyWide:{label:'3D 展示静态替代图 (4:3 横幅)',width:1600,height:1200},
 sceneCard:{label:'应用列表卡片',width:1200,height:900},
 // 3.6:1 通栏横幅：安防等行业由用户提供超宽原图，卡片内右对齐裁切展示，故与 4:3 并列为两种卡片规格。
 sceneCardWide:{label:'应用卡片宽幅横幅 (3.6:1)',width:3840,height:1080},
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
// 同一位置允许并列多种规格（如 4:3 卡片与 3.6:1 通栏横幅）：命中任一即通过。
// 单规格时沿用 checkImage 的原文案，避免改变既有字段的报错措辞。
export function checkImageAny(purposes:ImagePurpose[],width:number,height:number){
 if(purposes.some(purpose=>checkImage(purpose,width,height)===true))return true
 if(purposes.length===1)return checkImage(purposes[0],width,height)
 return `图片不符合任一允许规格。${purposes.map(imageRequirement).join(' 或 ')}`
}
