import type {SiteTemplate} from '../contracts'
import {Header,Footer} from './Chrome'
import Effects from './Effects'
import {I18nProvider} from './i18n'
import {contactEmailChannels} from '@/lib/contact-emails'

export const template:SiteTemplate={
  id:'dark-tech',
  name:'工业影像',
  version:'4.9.2',
  contractVersion:1,
  stylesheet:'/templates/dark-tech/style.css?v=4.9.2',
  Shell:({settings,children,builder,catalogMenu,locale})=>(
    <I18nProvider initialLocale={locale}>
      <Header brand={settings.brandName||'Fundamental'} navigation={builder?.customNavigation?builder.navigation:undefined} catalogMenu={catalogMenu}/>
      <Effects/>
      <main id="main">{children}</main>
      <Footer brand={settings.brandName||'Fundamental'} tagline={settings.tagline||undefined} emails={contactEmailChannels(settings)} phone={settings.phone} address={settings.address} catalogMenu={catalogMenu}/>
    </I18nProvider>
  ),
  pages:{
    Home:async props=>{const {default:View}=await import('./Home');return <View {...props}/>},
    Products:async props=>{const {default:View}=await import('./Products');return <View {...props}/>},
    Selection:async props=>{const {default:View}=await import('./Selection');return <View {...props}/>},
    SelectionCenter:async props=>{const {default:View}=await import('./SelectionCenter');return <View {...props}/>},
    Search:async props=>{const {default:View}=await import('./Search');return <View {...props}/>},
    Product:async props=>{const {default:View}=await import('./Product');return <View {...props}/>},
    Series:async props=>{const {default:View}=await import('./SeriesPage');return <View {...props}/>},
    Applications:async props=>{const {default:View}=await import('./Applications');return <View {...props}/>},
    Application:async props=>{const {default:View}=await import('./Application');return <View {...props}/>},
    News:async props=>{const {default:View}=await import('./News');return <View {...props}/>},
    Article:async props=>{const {default:View}=await import('./Article');return <View {...props}/>},
    Inquiry:async props=>{const {default:View}=await import('./Inquiry');return <View {...props}/>},
    Documents:async props=>{const {default:View}=await import('./DocumentLibrary');return <View {...props}/>},
    About:async props=>{const {default:View}=await import('./About');return <View {...props}/>},
    Partnership:async props=>{const {default:View}=await import('./Partnership');return <View {...props}/>},
    Privacy:async props=>{const {default:View}=await import('./Privacy');return <View {...props}/>},
    CookiePolicy:async props=>{const {default:View}=await import('./CookiePolicy');return <View {...props}/>}
  }
}
