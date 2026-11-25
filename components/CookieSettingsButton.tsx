'use client'

import {consentCopy} from '@/lib/consent-copy'
import type {SiteLocale} from '@/lib/locale'

export default function CookieSettingsButton({locale}:{locale:SiteLocale}){
 return <button type="button" className="mt-4 border px-4 py-2 text-sm" onClick={()=>window.dispatchEvent(new CustomEvent('ic:consent-open'))}>{consentCopy(locale).settings}</button>
}
