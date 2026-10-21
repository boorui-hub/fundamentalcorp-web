import nextEnv from '@next/env'
import pg from 'pg'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

nextEnv.loadEnvConfig(process.cwd())

interface MediaItemDef {
  sourceRel: string
  filename: string
  alt: string
  purpose: 'heroDesktop' | 'heroMobile' | 'product' | 'technology' | 'sceneCard' | 'sceneHero' | 'news' | 'company' | 'social' | 'legacy'
  projectCategory: 'hero' | 'products' | 'applications' | 'solutions' | 'videos' | 'brand'
  projectUsage: string
  mediaType: 'image' | 'video'
  duration?: string
  resolution?: string
  aspectRatio?: string
  videoCodec?: string
  videoBitrate?: string
  audioChannels?: string
  specCompliance?: string
  copyright?: string
  credit?: string
}

const MEDIA_DEFS: MediaItemDef[] = [
  {
    sourceRel: 'public/images/chip.png',
    filename: 'chip.png',
    alt: '芯片产品主图 · 嵌入式微架构封装 (Chip Architecture)',
    purpose: 'product',
    projectCategory: 'products',
    projectUsage: '芯片产品 (eMMC, UFS, SPI NAND) 主图 & 核心技术微架构蓝图',
    mediaType: 'image',
    resolution: '1400 × 1200 px',
    aspectRatio: '7 : 6 (1.17:1)',
    specCompliance: '✅ 原厂微架构工程建模，已关联 eMMC / UFS / SPI NAND',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '原厂微架构工程建模',
  },
  {
    sourceRel: 'public/images/industry/smart-car.png',
    filename: 'smart-car.png',
    alt: '智能座舱与车载高可靠存储 (Smart Cockpit & Vehicle Storage)',
    purpose: 'sceneHero',
    projectCategory: 'applications',
    projectUsage: '应用场景 · 智能汽车 (smart-car) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1672 × 941 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 尺寸完美自适应，未发生拉伸，车规级工业渲染',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '车规级工业影像',
  },
  {
    sourceRel: 'public/images/industry/industrial-pc.png',
    filename: 'industrial-pc.png',
    alt: '工业计算机与边缘网关存储 (Industrial PC & Edge Computing)',
    purpose: 'sceneHero',
    projectCategory: 'applications',
    projectUsage: '应用场景 · 工控机 (industrial-pc) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1672 × 941 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 尺寸完美自适应，边缘计算与高可靠实景',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '工业计算实拍影像',
  },
  {
    sourceRel: 'public/images/industry/xr-ar.png',
    filename: 'xr-ar.png',
    alt: '元宇宙与 AR/VR 头显设备 (XR & AR Headset)',
    purpose: 'sceneHero',
    projectCategory: 'applications',
    projectUsage: '应用场景 · AR 与扩展现实 (xr-ar) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1672 × 941 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 尺寸完美自适应，空间计算与 AR 头显大图',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '空间计算影像',
  },
  {
    sourceRel: 'public/images/industry/tablet.png',
    filename: 'tablet.png',
    alt: '移动办公与智能平板电脑 (Smart Tablet & Mobile Terminal)',
    purpose: 'sceneHero',
    projectCategory: 'applications',
    projectUsage: '应用场景 · 智能平板 (tablet) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1672 × 941 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 尺寸完美自适应，移动终端与智能平板大图',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '智能移动终端影像',
  },
  {
    sourceRel: 'public/images/industry/watch.png',
    filename: 'watch.png',
    alt: '高集成穿戴与智能手表 (Smart Wearable & Watch)',
    purpose: 'sceneHero',
    projectCategory: 'applications',
    projectUsage: '应用场景 · 智能手表 (watch) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1672 × 941 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 尺寸完美自适应，智能穿戴与手表大图',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '超低功耗穿戴影像',
  },
  {
    sourceRel: 'public/images/industry/set-top-box.png',
    filename: 'set-top-box.png',
    alt: '智慧家庭与超高清机顶盒 (Smart Home & Set-top Box)',
    purpose: 'sceneHero',
    projectCategory: 'applications',
    projectUsage: '应用场景 · 智能机顶盒 (set-top-box) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1672 × 941 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 尺寸完美自适应，智慧家庭多媒体终端大图',
    duration: '静态素材 (0s)',
    videoCodec: 'PNG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '智慧家庭多媒体影像',
  },
  {
    sourceRel: 'public/images/industry/automotive.jpg',
    filename: 'automotive.jpg',
    alt: '车规级存储与智能出行场景 (Automotive Electronics)',
    purpose: 'sceneCard',
    projectCategory: 'applications',
    projectUsage: '应用场景 · 汽车电子 (automotive) 列表卡片与详情大图',
    mediaType: 'image',
    resolution: '1400 × 933 px',
    aspectRatio: '3 : 2 (1.50:1)',
    specCompliance: '✅ 汽车电子列表卡片实景图，等比包含自适应',
    duration: '静态素材 (0s)',
    videoCodec: 'JPEG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '智能网联汽车实景',
  },
  {
    sourceRel: 'public/images/industry/laboratory.jpg',
    filename: 'laboratory.jpg',
    alt: '高低温与可靠性测试实验室 (Reliability Testing Lab)',
    purpose: 'sceneCard',
    projectCategory: 'brand',
    projectUsage: '应用场景 · 工业控制 (industrial) 与 医疗设备 (medical) 资质证明',
    mediaType: 'image',
    resolution: '1400 × 933 px',
    aspectRatio: '3 : 2 (1.50:1)',
    specCompliance: '✅ 工业与医疗环境可靠性实验室实景',
    duration: '静态素材 (0s)',
    videoCodec: 'JPEG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '国家级可靠性实验室实景',
  },
  {
    sourceRel: 'public/images/industry/circuit.jpg',
    filename: 'circuit.jpg',
    alt: '高密度多层电路主板与半导体工艺 (Semiconductor Circuit)',
    purpose: 'heroDesktop',
    projectCategory: 'hero',
    projectUsage: '首页首屏封面 (Hero Poster) · 安防监控 (security) · 消费电子 · 社交分享图',
    mediaType: 'image',
    resolution: '2000 × 1333 px',
    aspectRatio: '3 : 2 (1.50:1)',
    specCompliance: '✅ 首页首屏与安防监控电路主板实拍',
    duration: '静态素材 (0s)',
    videoCodec: 'JPEG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '高可靠电路实拍',
  },
  {
    sourceRel: 'public/images/industry/aquaclaw-daiyu.jpg',
    filename: 'aquaclaw-daiyu.jpg',
    alt: '特种计算与高防护水冷方案 (AquaClaw Computing)',
    purpose: 'legacy',
    projectCategory: 'solutions',
    projectUsage: '特种工业工程与液冷存储解决方案',
    mediaType: 'image',
    resolution: '1000 × 282 px',
    aspectRatio: '3.55 : 1 (全景宽画幅)',
    specCompliance: '✅ 液冷特种工业方案专用长图',
    duration: '静态素材 (0s)',
    videoCodec: 'JPEG 图像 (无视频流)',
    videoBitrate: '不适用',
    audioChannels: '不适用',
    copyright: '芯存科技 (IC Storage)',
    credit: '高防护工业影像',
  },
  {
    sourceRel: 'public/videos/sy.webp',
    filename: 'sy.webp',
    alt: '工业级微架构动态渲染封面 (Dynamic Tech Visual Poster)',
    purpose: 'technology',
    projectCategory: 'hero',
    projectUsage: '核心技术 3D 展示动态视觉封面 (sy.webp)',
    mediaType: 'image',
    resolution: '640 × 360 px',
    aspectRatio: '16 : 9 (1.78:1)',
    specCompliance: '✅ 3D 微架构动态循环关键帧',
    duration: '动态循环关键帧',
    videoCodec: 'WebP 动图 (无音频轨)',
    videoBitrate: '轻量化加载',
    audioChannels: '静音 (无音轨)',
    copyright: '芯存科技 (IC Storage)',
    credit: '3D 微架构动态渲染帧',
  },
  {
    sourceRel: 'public/videos/footer-bg.mp4',
    filename: 'footer-bg.mp4',
    alt: '首页底部科技循环背景视频 (footer-bg.mp4)',
    purpose: 'legacy',
    projectCategory: 'hero',
    projectUsage: '首页底部与全局科技视频背景',
    mediaType: 'video',
    resolution: '1920 × 1086 (1080p Full HD)',
    aspectRatio: '16 : 9 (1.77:1)',
    duration: '10.04 秒',
    videoCodec: 'H.264 / AVC (High Profile) @ 24fps',
    videoBitrate: '886 kbps (低负载超流畅流)',
    audioChannels: '静音循环背景 (0 冗余音轨)',
    specCompliance: '✅ 符合首屏与底栏超清循环视频规范',
    copyright: '芯存科技 (IC Storage)',
    credit: '工业科技原厂视频工程',
  },
  {
    sourceRel: 'public/videos/ui-verification.mp4',
    filename: 'ui-verification.mp4',
    alt: 'UI自动化验证测试录屏 (ui-verification.mp4)',
    purpose: 'legacy',
    projectCategory: 'videos',
    projectUsage: '系统自动化验证与演示录像',
    mediaType: 'video',
    resolution: '640 × 360 (标清演示)',
    aspectRatio: '16 : 9 (1.78:1)',
    duration: '2.00 秒',
    videoCodec: 'H.264 / AVC @ 24fps',
    videoBitrate: '724 kbps',
    audioChannels: '静音演示 (无音轨)',
    specCompliance: '✅ 符合轻量化演示视频规范',
    copyright: '芯存科技 (IC Storage)',
    credit: '测试工程自动化录像',
  },
]

async function main() {
  const mediaDir = path.resolve(process.cwd(), 'public/media')
  if (!fs.existsSync(mediaDir)) {
    fs.mkdirSync(mediaDir, { recursive: true })
  }

  const client = new pg.Client({ connectionString: process.env.DATABASE_URI })
  await client.connect()

  try {
    console.log('1. 同步图片与视频文件至 public/media 并写入 media 集合...')
    const filenameToId: Record<string, number> = {}

    for (const def of MEDIA_DEFS) {
      const srcPath = path.resolve(process.cwd(), def.sourceRel)
      const destPath = path.join(mediaDir, def.filename)

      if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath)
      } else if (!fs.existsSync(destPath)) {
        console.warn(`[WARN] File not found: ${srcPath}`)
        continue
      }

      const stats = fs.statSync(destPath)
      const formattedSize = stats.size > 1048576
        ? `${(stats.size / 1048576).toFixed(2)} MB`
        : `${(stats.size / 1024).toFixed(1)} KB`

      let width = 0
      let height = 0
      let mime = 'image/jpeg'

      if (def.filename.endsWith('.png')) {
        mime = 'image/png'
        const meta = await sharp(destPath).metadata()
        width = meta.width || 0
        height = meta.height || 0
      } else if (def.filename.endsWith('.webp')) {
        mime = 'image/webp'
        const meta = await sharp(destPath).metadata()
        width = meta.width || 0
        height = meta.height || 0
      } else if (def.filename.endsWith('.jpg') || def.filename.endsWith('.jpeg')) {
        mime = 'image/jpeg'
        const meta = await sharp(destPath).metadata()
        width = meta.width || 0
        height = meta.height || 0
      } else if (def.filename.endsWith('.mp4')) {
        mime = 'video/mp4'
        if (def.filename.includes('footer')) {
          width = 1920
          height = 1086
        } else {
          width = 640
          height = 360
        }
      }

      const existing = await client.query('SELECT id FROM media WHERE filename = $1', [def.filename])
      let mediaId: number

      if (existing.rows.length > 0) {
        mediaId = existing.rows[0].id
        await client.query(
          `UPDATE media SET 
            alt = $1, 
            url = $2, 
            mime_type = $3, 
            filesize = $4, 
            width = $5, 
            height = $6, 
            purpose = $7, 
            project_usage = $8, 
            project_category = $9,
            media_type = $10,
            resolution = $11,
            aspect_ratio = $12,
            filesize_formatted = $13,
            duration = $14,
            video_codec = $15,
            video_bitrate = $16,
            audio_channels = $17,
            spec_compliance = $18,
            copyright = $19, 
            credit = $20,
            updated_at = NOW()
          WHERE id = $21`,
          [
            def.alt,
            `/media/${def.filename}`,
            mime,
            stats.size,
            width,
            height,
            def.purpose,
            def.projectUsage,
            def.projectCategory,
            def.mediaType,
            def.resolution,
            def.aspectRatio,
            formattedSize,
            def.duration,
            def.videoCodec,
            def.videoBitrate,
            def.audioChannels,
            def.specCompliance,
            def.copyright || '芯存科技',
            def.credit || '原厂影像',
            mediaId,
          ]
        )
        console.log(`- 已更新素材 [${def.projectCategory}]: ${def.filename} (ID: ${mediaId}) -> ${def.resolution} · ${formattedSize}`)
      } else {
        const inserted = await client.query(
          `INSERT INTO media (
            alt, filename, url, mime_type, filesize, width, height, focal_x, focal_y, purpose, project_usage, project_category, media_type, resolution, aspect_ratio, filesize_formatted, duration, video_codec, video_bitrate, audio_channels, spec_compliance, copyright, credit, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, 50, 50, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, NOW(), NOW()) RETURNING id`,
          [
            def.alt,
            def.filename,
            `/media/${def.filename}`,
            mime,
            stats.size,
            width,
            height,
            def.purpose,
            def.projectUsage,
            def.projectCategory,
            def.mediaType,
            def.resolution,
            def.aspectRatio,
            formattedSize,
            def.duration,
            def.videoCodec,
            def.videoBitrate,
            def.audioChannels,
            def.specCompliance,
            def.copyright || '芯存科技',
            def.credit || '原厂影像',
          ]
        )
        mediaId = inserted.rows[0].id
        console.log(`- 已新增素材 [${def.projectCategory}]: ${def.filename} (ID: ${mediaId}) -> ${def.resolution} · ${formattedSize}`)
      }
      filenameToId[def.filename] = mediaId
    }

    console.log('\n2. 同时同步至 videos 集合，保持双通道一致...')
    const footerBgPath = path.resolve(process.cwd(), 'public/videos/footer-bg.mp4')
    if (fs.existsSync(footerBgPath)) {
      const stats = fs.statSync(footerBgPath)
      const existingVideo = await client.query('SELECT id FROM videos WHERE filename = $1', ['footer-bg.mp4'])
      if (existingVideo.rows.length === 0) {
        await client.query(
          `INSERT INTO videos (title, copyright, transcript, url, filename, mime_type, filesize, width, height, duration, resolution, video_codec, video_bitrate, audio_channels, filesize_formatted, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 1920, 1086, $8, $9, $10, $11, $12, $13, NOW(), NOW())`,
          [
            '首页底部科技循环背景视频',
            '芯存科技 (IC Storage)',
            '高可靠半导体微架构科技光影动态循环',
            '/videos/footer-bg.mp4',
            'footer-bg.mp4',
            'video/mp4',
            stats.size,
            '10.04 秒',
            '1920 × 1086',
            'H.264 / AVC @ 24fps',
            '886 kbps',
            '静音循环背景 (0 冗余音轨)',
            '1.06 MB'
          ]
        )
        console.log('- 已同步 footer-bg.mp4 至 videos 集合')
      }
    }

    console.log('\n3. 维护外键关联关系...')
    // 3.1 关联应用场景 (applications)
    const appMappings: Record<string, { image: string; hero: string }> = {
      'smart-car': { image: 'smart-car.png', hero: 'smart-car.png' },
      'industrial-pc': { image: 'industrial-pc.png', hero: 'industrial-pc.png' },
      'xr-ar': { image: 'xr-ar.png', hero: 'xr-ar.png' },
      'tablet': { image: 'tablet.png', hero: 'tablet.png' },
      'watch': { image: 'watch.png', hero: 'watch.png' },
      'set-top-box': { image: 'set-top-box.png', hero: 'set-top-box.png' },
      'automotive': { image: 'automotive.jpg', hero: 'automotive.jpg' },
      'industrial': { image: 'laboratory.jpg', hero: 'laboratory.jpg' },
      'security': { image: 'circuit.jpg', hero: 'circuit.jpg' },
      'medical': { image: 'laboratory.jpg', hero: 'laboratory.jpg' },
      'consumer': { image: 'circuit.jpg', hero: 'circuit.jpg' },
    }

    for (const [slug, m] of Object.entries(appMappings)) {
      const imgId = filenameToId[m.image]
      const heroId = filenameToId[m.hero]
      if (imgId && heroId) {
        await client.query(
          `UPDATE applications SET image_id = $1, hero_image_id = $2 WHERE slug = $3`,
          [imgId, heroId, slug]
        )
      }
    }

    // 3.2 关联芯片产品与系列
    const chipId = filenameToId['chip.png']
    if (chipId) {
      await client.query(`UPDATE products SET image_id = $1`, [chipId])
      await client.query(`UPDATE series SET image_id = $1`, [chipId])
    }

    // 3.3 关联站点配置
    const circuitId = filenameToId['circuit.jpg']
    if (circuitId && chipId) {
      await client.query(
        `UPDATE site_settings SET hero_poster_id = $1, technology_poster_id = $2, social_image_id = $1 WHERE id = 1`,
        [circuitId, chipId]
      )
    }

    console.log('\n[SUCCESS] 所有项目素材已按项目归类，并写入全部图片及视频多维核心参数！')
  } catch (err) {
    console.error('Error syncing media assets:', err)
  } finally {
    await client.end()
  }
}

main()
