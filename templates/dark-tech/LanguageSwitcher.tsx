'use client'

import React, {useState, useRef, useEffect} from 'react'
import {Globe, ChevronDown, Check} from 'lucide-react'
import {useI18n, LOCALES, type Locale} from './i18n'

export default function LanguageSwitcher({className = '', variant = 'light'}: {className?: string; variant?: 'dark' | 'light'}) {
  const {locale, setLocale, currentMeta, t} = useI18n()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('click', handleOutsideClick)
    return () => document.removeEventListener('click', handleOutsideClick)
  }, [])

  const isDark = variant === 'dark'

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={
          isDark
            ? "flex items-center gap-1.5 py-1.5 text-sm font-medium text-white/90 hover:text-[#0066FF] transition-colors focus:outline-none group"
            : "h-9 px-2.5 sm:px-3 rounded-full bg-white/80 hover:bg-white text-gray-700 hover:text-[#0066FF] border border-gray-200/80 shadow-sm backdrop-blur-md flex items-center gap-1.5 text-xs font-semibold transition-all focus:outline-none"
        }
        aria-label={t('nav.lang_select')}
        aria-expanded={open}
      >
        <Globe size={16} className={isDark ? "text-white/80 group-hover:text-[#0066FF] transition-colors" : "text-[#0066FF]"} />
        <span className={isDark ? "text-[13.5px] font-medium uppercase" : "text-[12px]"}>{currentMeta.code}</span>
        <ChevronDown size={13} className={`transition-transform duration-200 ${isDark ? 'text-white/60 group-hover:text-[#0066FF]' : 'text-gray-400'} ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className={`absolute right-0 mt-2 w-40 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150 ${
          isDark ? 'bg-black/95 backdrop-blur-2xl border border-white/20' : 'bg-white/95 backdrop-blur-xl border border-gray-100'
        }`}>
          <div className={`px-3 py-1.5 text-[10px] font-mono border-b uppercase tracking-wider ${
            isDark ? 'text-white/40 border-white/10' : 'text-gray-400 border-gray-100'
          }`}>
            Language / 语言 / Ngôn ngữ
          </div>
          {LOCALES.map(item => {
            const isSelected = item.key === locale
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setLocale(item.key)
                  setOpen(false)
                }}
                className={`w-full px-3 py-2 text-left flex items-center justify-between text-xs transition-colors ${
                  isSelected
                    ? isDark
                      ? 'text-[#0066FF] font-bold bg-white/10'
                      : 'text-[#0066FF] font-bold bg-blue-50/70'
                    : isDark
                    ? 'text-white/80 hover:bg-white/10 hover:text-white'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{item.flag}</span>
                  <span>{item.nativeName}</span>
                </div>
                {isSelected && <Check size={14} className="text-[#0066FF]" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
