import type { SiteTemplate } from '../contracts'
import { Header, Footer } from './Chrome'
import { I18nProvider } from './i18n'
/* 共享组件（InquiryForm 等）内部消费 dark-tech 的语言上下文；这里只为它们提供同一个 locale，
   不引用 dark-tech 的页面、样式或数据结构。 */
import { I18nProvider as SharedI18nProvider } from '../dark-tech/i18n'

export const template: SiteTemplate = {
  id: 'kowin',
  name: '工程选型',
  version:'1.0.0',
  contractVersion: 1,
  stylesheet: '/templates/kowin/style.css?v=1.0.0',
  Shell: ({ settings, children, builder, locale }) => (
    <I18nProvider initialLocale={locale}>
      <SharedI18nProvider initialLocale={locale}>
        <Header brand={settings.brandName || 'Fundamental'} navigation={builder?.customNavigation ? builder.navigation : undefined} />
        <main id="main">{children}</main>
        <Footer
          brand={settings.brandName || 'Fundamental'}
          tagline={settings.tagline || undefined}
          email={settings.contactEmail}
          phone={settings.phone}
          address={settings.address}
        />
      </SharedI18nProvider>
    </I18nProvider>
  ),
  pages: {
    Home: async (props) => {
      const { default: View } = await import('./Home')
      return <View {...props} />
    },
    Products: async (props) => {
      const { default: View } = await import('./Products')
      return <View {...props} />
    },
    Product: async (props) => {
      const { default: View } = await import('./Product')
      return <View {...props} />
    },
    Applications: async (props) => {
      const { default: View } = await import('./Applications')
      return <View {...props} />
    },
    Application: async (props) => {
      const { default: View } = await import('./Application')
      return <View {...props} />
    },
    News: async (props) => {
      const { default: View } = await import('./News')
      return <View {...props} />
    },
    Article: async (props) => {
      const { default: View } = await import('./Article')
      return <View {...props} />
    },
    Inquiry: async (props) => {
      const { default: View } = await import('./Inquiry')
      return <View {...props} />
    },
    Documents: async (props) => {
      const { default: View } = await import('./Documents')
      return <View {...props} />
    },
    About: async (props) => {
      const { default: View } = await import('./About')
      return <View {...props} />
    },
    Privacy: async (props) => {
      const { default: View } = await import('./Privacy')
      return <View {...props} />
    }
  }
}
