const fs=require('node:fs');
let s=fs.readFileSync('globals/index.ts','utf8');
s="import {validHeroVideo} from '../lib/hero-media'\n"+s;
s=s.replace("{name:'address',label:'地址',type:'text'}]}","{name:'address',label:'地址',type:'text'},{name:'heroVideoURL',dbName:'hero_video_u_r_l',label:'首屏视频地址',type:'text',validate:(v:unknown)=>validHeroVideo(v)||'请输入站内 MP4 路径或 HTTPS MP4 地址',admin:{description:'工业影像版使用。填写已获授权的 MP4 地址；留空显示静态封面。建议静音循环 8–12 秒。'}},{name:'heroPoster',label:'首屏封面图',type:'upload',relationTo:'media',admin:{description:'用于视频未播放、加载失败及减少动态模式。留空使用内置电路场景图。'}}]}");
s=s.replace('已安装智能科技（参考中科创达）、经典品牌与简洁产品模板。旧版完整保留，可随时切换。切换仅改变展示，不复制或重置内容；保存后刷新官网生效。简洁模板使用静态首屏，3D 设置仅适用于经典品牌。','已安装工业影像（dark-tech）、经典品牌与简洁产品模板。切换不复制或重置内容；保存后刷新官网生效。工业影像和经典品牌支持 3D，工业影像首屏媒体在站点设置中配置。旧智能科技版保存在 backups/ui-20260926。');
fs.writeFileSync('globals/index.ts',s);
for(const file of ['templates/dark-tech/index.tsx','templates/catalog.ts']){let text=fs.readFileSync(file,'utf8');if(file.includes('index'))text=text.replace("name:'智能科技',version:'1.0.0'","name:'工业影像',version:'2.0.0'").replace('style.css?v=1.0.0','style.css?v=2.0.0');else text=text.replace("label:'智能科技 · dark-tech',version:'1.0.0'","label:'工业影像 · dark-tech',version:'2.0.0'");fs.writeFileSync(file,text)}
