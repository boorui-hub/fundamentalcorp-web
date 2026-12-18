'use client'
import type {InquiryQuery} from '@/templates/contracts'
import {useRef,useState} from 'react'
import Link from 'next/link'
import {currentAttribution} from '@/lib/attribution-client'
import {applicationLabels} from '@/lib/lead'
import {useI18n} from '@/templates/dark-tech/i18n'

function inquirySource(){try{return sessionStorage.getItem('ic-source')||'direct'}catch{return 'direct'}}

function getAppLabel(appKey: string, t: (key: string, def?: string) => string, locale: string) {
  const map: Record<string, string> = {
    automotive: t('inquiry.app_automotive', '汽车电子'),
    industrial: t('inquiry.app_industrial', '工业控制'),
    security: t('inquiry.app_security', '安防监控'),
    medical: t('inquiry.app_medical', '医疗设备'),
    consumer: t('inquiry.app_consumer', '消费电子'),
  }
  return map[appKey] || (locale === 'zh' ? applicationLabels[appKey] || appKey : appKey)
}

export default function InquiryForm({product='',application='',scenario='',scenarioTitle='',document='',documentTitle='',productId='',model='',intent=''}:InquiryQuery){
  const {t, locale} = useI18n()
  const initialType = ['product','consult','sample','bom'].includes(intent) ? intent : 'product'
  const [inquiryType,setInquiryType] = useState(initialType)
  const missingDatasheet = intent === 'datasheet'
  const missingLine = missingDatasheet && (product || model)
    ? `${t('inquiry.ds_prefix', '申请补充规格书')}${locale === 'zh' ? '：' : ': '}${[product, model].filter(Boolean).join(' · ')}`
    : ''
  const [busy,setBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [success,setSuccess]=useState(false)
  const id=useRef('')

  const fields = [
    { name: 'companyName', label: t('inquiry.form_company', '公司名称'), type: 'text', max: 120, min: 2, required: true },
    { name: 'contactName', label: t('inquiry.form_contact', '联系人'), type: 'text', max: 80, min: 1, required: true },
    { name: 'email', label: t('inquiry.form_email', '电子邮箱'), type: 'email', max: 180, min: 1, required: true },
    { name: 'phone', label: t('inquiry.form_phone', '联系电话（选填）'), type: 'tel', max: 40, min: 0, required: false }
  ]

  return (
    <form className="inquiry-form" onSubmit={async e=>{
      e.preventDefault()
      if(busy)return
      const form=e.currentTarget
      setBusy(true)
      setMessage('')
      if(!id.current)id.current=crypto.randomUUID()
      const data=Object.fromEntries(new FormData(form))
      const typeLabel = t(`inquiry.type_${inquiryType}`, inquiryType)
      const typePrefix = `${t('inquiry.form_type_label', '询价类型')}${locale === 'zh' ? '：' : ': '}${typeLabel}\n`
      const requirement = `${typePrefix}${String(data.requirement || '')}`.slice(0, 5000)
      try{
        const res=await fetch('/api/lead',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify({
            ...data,
            requirement,
            consent:data.consent==='on',
            submissionId:id.current,
            utmSource:inquirySource(),
            attribution:currentAttribution()
          })
        })
        const body=await res.json()
        if(!res.ok)throw new Error(body.error)
        setSuccess(true)
        setMessage(t('inquiry.form_success', '需求已成功提交。感谢您的信任，我们将通过您留下的联系方式与您沟通。'))
        form.reset()
      }catch(err){
        setMessage(err instanceof Error?err.message:(locale === 'zh' ? '网络异常，请重试。' : 'Network error, please retry.'))
      }finally{
        setBusy(false)
      }
    }}>
      {scenarioTitle && (
        <p className="full-width">
          {locale === 'zh' ? '应用设备：' : 'Device: '}{scenarioTitle}
        </p>
      )}
      {missingDatasheet && (
        <p className="full-width">{t('inquiry.ds_note', '该料号暂无公开规格书；提交后我们会核对版本并发送给你。')}</p>
      )}
      {documentTitle && (
        <p className="full-width">
          {locale === 'zh' ? '申请资料：' : 'Document: '}{documentTitle}
        </p>
      )}
      <input type="hidden" name="scenario" value={scenario}/>
      <input type="hidden" name="document" value={document}/>
      <input type="hidden" name="productId" value={productId}/>

      {fields.map(f=>(
        <div className="field" key={f.name}>
          <label htmlFor={f.name}>{f.label}</label>
          <input
            id={f.name}
            name={f.name}
            type={f.type}
            maxLength={f.max}
            required={f.required}
            minLength={f.min}
            disabled={success}
          />
        </div>
      ))}

      <div className="field full-width">
        <label htmlFor="inquiryType">{t('inquiry.form_type_label', '询价类型')}</label>
        <select
          id="inquiryType"
          value={inquiryType}
          onChange={e=>setInquiryType(e.target.value)}
          disabled={success}
        >
          <option value="product">{t('inquiry.type_product', '产品咨询')}</option>
          <option value="consult">{t('inquiry.type_consult', '技术支持与选型咨询')}</option>
          <option value="sample">{t('inquiry.type_sample', '样品申请')}</option>
          <option value="bom">{t('inquiry.type_bom', 'BOM 报价')}</option>
        </select>
      </div>

      <div className="field full-width">
        <label htmlFor="application">{t('inquiry.form_app_label', '应用领域')}</label>
        <select id="application" name="application" required defaultValue={application in applicationLabels?application:''} disabled={success}>
          <option value="" disabled>{t('inquiry.form_app_ph', '请选择应用领域')}</option>
          {Object.keys(applicationLabels).map(key=>(
            <option key={key} value={key}>{getAppLabel(key, t, locale)}</option>
          ))}
        </select>
      </div>

      <div className="field full-width">
        <label htmlFor="requirement">{t('inquiry.form_req_label', '项目需求')}</label>
        <textarea
          id="requirement"
          name="requirement"
          required
          minLength={10}
          maxLength={5000}
          disabled={success}
          defaultValue={[
            !missingDatasheet && product && (locale === 'zh' ? `咨询产品：${product}` : `Product: ${product}`),
            missingLine,
            scenarioTitle && (locale === 'zh' ? `应用设备：${scenarioTitle}` : `Device: ${scenarioTitle}`),
            documentTitle && (locale === 'zh' ? `申请资料：${documentTitle}` : `Document: ${documentTitle}`)
          ].filter(Boolean).join('\n') + (missingLine||product||scenarioTitle||documentTitle?'\n':'')}
          placeholder={t('inquiry.form_req_ph', '请描述容量、接口、应用环境、预计采购量和项目时间（至少 10 个字）')}
        />
      </div>

      <input name="website" className="honey" tabIndex={-1} autoComplete="off" aria-hidden="true"/>

      <label className="consent full-width">
        <input name="consent" type="checkbox" required disabled={success}/>
        <span>
          {t('inquiry.form_consent_pre', '我已阅读')}
          <Link href="/privacy" target="_blank">{t('inquiry.form_consent_link', '隐私政策')}</Link>
          {t('inquiry.form_consent_post', '，同意为处理本次咨询使用所填信息。')}
        </span>
      </label>

      {message && (
        <p role={success?'status':'alert'} className={`form-message full-width ${success?'':'error'}`}>
          {message}
        </p>
      )}

      <div className="full-width">
        <button className="gold-button" disabled={busy||success} type="submit">
          {busy
            ? t('inquiry.form_submitting', '正在提交…')
            : success
              ? (locale === 'zh' ? '已提交' : (locale === 'vi' ? 'Đã gửi' : 'Submitted'))
              : t('inquiry.form_submit', '提交需求 →')}
        </button>
      </div>
    </form>
  )
}
