import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd());Object.assign(process.env,{NODE_ENV:'production'})
import {deviceContent,industryContent,seriesContent} from '../templates/dark-tech/industry'
const {getPayload}=await import('payload');const {default:config}=await import('../payload.config');const p=await getPayload({config})
const industries:Record<string,'automotive'|'industrial'|'consumer'>={'smart-car':'automotive','industrial-pc':'industrial','xr-ar':'consumer',tablet:'consumer',watch:'consumer','set-top-box':'consumer'}
for(const [i,d] of deviceContent.entries()){
 const found=await p.find({collection:'applications',where:{slug:{equals:d.slug}},limit:1})
 if(!found.totalDocs)await p.create({collection:'applications',data:{title:d.title,slug:d.slug,description:d.description,publicationStatus:'published',industry:industries[d.slug],eyebrow:d.en,headline:d.headline,needs:d.needs.map(([title,description])=>({title,description})),fallbackImage:d.image,sortOrder:i+1,featured:true}})
}
for(const [slug,d] of Object.entries(industryContent)){
 const doc=(await p.find({collection:'applications',where:{slug:{equals:slug}},limit:1})).docs[0]
 if(doc&&!doc.industry)await p.update({collection:'applications',id:doc.id,data:{industry:slug as any,eyebrow:d.en,headline:d.headline,needs:d.needs.map(([title,description])=>({title,description})),fallbackImage:d.image,sortOrder:20,featured:false}})
}
for(const [category,d] of Object.entries(seriesContent)){
 const found=(await p.find({collection:'series',where:{category:{equals:category}},limit:1})).docs[0]
 const series=found||await p.create({collection:'series',data:{name:category,slug:category.toLowerCase().replaceAll(' ','-'),category:category as any,description:d.description,publicationStatus:'published'}})
 const products=await p.find({collection:'products',where:{and:[{category:{equals:category}},{isSample:{equals:true}}]},limit:100})
 for(const product of products.docs)if(!product.series)await p.update({collection:'products',id:product.id,data:{recordType:'overview',series:series.id}})
}
console.log('CMS device scenes and series initialized; existing custom content preserved; sample products remain explicitly marked as samples')
await p.destroy();process.exit(0)
