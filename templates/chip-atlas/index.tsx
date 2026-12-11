import type {SiteTemplate} from '../contracts'
import {Header,Footer} from './Chrome'
import Motion from './Motion'










export const template:SiteTemplate={id:'chip-atlas',name:'芯片影像',version:'1.0.1',contractVersion:1,stylesheet:'/templates/chip-atlas/style.css?v=1.0.1',Shell:({settings,children,builder})=><><Header brand={settings.brandName||'Fundamental'} navigation={builder?.customNavigation?builder.navigation:undefined}/><main id="main">{children}</main><Motion/><Footer brand={settings.brandName||'Fundamental'} tagline={settings.tagline||undefined} email={settings.contactEmail} phone={settings.phone} address={settings.address}/></>,pages:{Home:async props=>{const {default:View}=await import('./Home');return <View {...props}/>},Products:async props=>{const {default:View}=await import('./Products');return <View {...props}/>},Product:async props=>{const {default:View}=await import('./Product');return <View {...props}/>},Applications:async props=>{const {default:View}=await import('./Applications');return <View {...props}/>},Application:async props=>{const {default:View}=await import('./Application');return <View {...props}/>},News:async props=>{const {default:View}=await import('./News');return <View {...props}/>},Article:async props=>{const {default:View}=await import('./Article');return <View {...props}/>},Inquiry:async props=>{const {default:View}=await import('./Inquiry');return <View {...props}/>},About:async props=>{const {default:View}=await import('./About');return <View {...props}/>},Privacy:async props=>{const {default:View}=await import('./Privacy');return <View {...props}/>}}
}



