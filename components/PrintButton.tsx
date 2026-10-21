'use client'
import { useI18n } from '../templates/dark-tech/i18n'

export default function PrintButton(){
  const { t } = useI18n()
  return <button className="print-button" onClick={()=>window.print()}>{t('common.print_pdf','打印 / 保存 PDF')}</button>
}
