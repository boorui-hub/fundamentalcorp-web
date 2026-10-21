'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { validHeroVideo } from '@/lib/hero-media'
import { useI18n } from './i18n'

export default function HeroMedia({
  videoURL,
  poster,
  alt,
  mobilePoster,
  captions,
}: {
  videoURL?: string | null
  poster: string
  alt: string
  mobilePoster?: string | null
  captions?: string | null
}) {
  const { t, locale } = useI18n()
  const host = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [visible, setVisible] = useState(false)
  const [allowed, setAllowed] = useState(false)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () =>
      setAllowed(
        !media.matches && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
      )
    update()
    media.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    if (host.current) observer.observe(host.current)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const el = video.current
    if (!el) return
    if (allowed && visible && !paused) {
      void el.play().catch((error: DOMException) => {
        if (error.name !== 'AbortError') {
          setPaused(true)
          setReady(false)
        }
      })
    } else {
      el.pause()
    }
  }, [allowed, visible, paused, videoURL])

  const hasVideo = !!videoURL && validHeroVideo(videoURL) && allowed && !failed

  return (
    <>
      <div className={'hero-media' + (mobilePoster ? ' has-mobile-poster' : '')} ref={host}>
        <Image
          className="industry-hero-image hero-desktop-image"
          src={poster}
          alt={alt}
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
        />
        {mobilePoster && (
          <Image
            className="industry-hero-image hero-mobile-image"
            src={mobilePoster}
            alt={alt}
            fill
            sizes="100vw"
          />
        )}
        {hasVideo && (
          <video
            ref={video}
            className={ready ? 'hero-video ready' : 'hero-video'}
            src={videoURL}
            muted
            loop
            playsInline
            preload="none"
            onPlaying={() => setReady(true)}
            onError={() => {
              setFailed(true)
              setReady(false)
            }}
            aria-hidden="true"
          >
            {captions && (
              <track
                kind="captions"
                srcLang={locale === 'zh' ? 'zh' : locale === 'vi' ? 'vi' : 'en'}
                label={locale === 'zh' ? '中文' : locale === 'vi' ? 'Tiếng Việt' : 'English'}
                src={'data:text/vtt;charset=utf-8,' + encodeURIComponent(captions)}
              />
            )}
          </video>
        )}
      </div>
      {hasVideo && visible && (
        <button
          className="hero-video-toggle"
          onClick={() => setPaused((p) => !p)}
          aria-label={
            paused
              ? t('hero.play_video', '播放背景视频')
              : t('hero.pause_video', '暂停背景视频')
          }
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
          <span>{paused ? t('hero.play', '播放') : t('hero.pause', '暂停')}</span>
        </button>
      )}
    </>
  )
}
