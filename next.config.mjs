import { withPayload } from '@payloadcms/next/withPayload'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

if (process.env.NODE_ENV === 'development') {
  initOpenNextCloudflareForDev()
}

export default withPayload({
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: { reactCompiler: false },
  images: {
    loader: 'custom',
    loaderFile: './lib/cloudflare-image-loader.ts',
    // 与 scripts/build-media-variants.mjs 的档位保持一致，srcset 里每个变体只出现一次。
    deviceSizes: [768, 1200, 1600, 2400],
    imageSizes: [480],
  },
})
