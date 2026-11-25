'use client'

import React, { useState } from 'react'
import { Download, FileText, Lock, X, CheckCircle2, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react'
import { useI18n } from '@/templates/dark-tech/i18n'
import { useModalDialog } from '@/lib/use-modal-dialog'
import type { Product } from '@/payload-types'

interface DatasheetGateModalProps {
  product: Product
  documentTitle?: string
  fullDatasheetUrl?: string
  isOpen: boolean
  onClose: () => void
}

export function DatasheetGateModal({
  product,
  documentTitle = 'Full Electrical & Pinout Technical Datasheet (PDF)',
  fullDatasheetUrl = '/downloads/foresee-industrial-emmc-5-1-full-datasheet.pdf',
  isOpen,
  onClose
}: DatasheetGateModalProps) {
  const { locale } = useI18n()
  const isEn = locale !== 'zh'

  const [email, setEmail] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [contactName, setContactName] = useState('')
  const [application, setApplication] = useState<'industrial' | 'automotive' | 'security' | 'medical' | 'consumer'>('industrial')
  const [requirement, setRequirement] = useState(
    isEn
      ? `Requesting complete electrical specs and pinout schematics for ${product.name} evaluation.`
      : `申请 ${product.name} 完整引脚定义与电气特性规格书，用于新项目硬件选型评估。`
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const dialogRef = useModalDialog(isOpen, onClose, isSubmitting)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      // 生成符合 Zod uuid 格式的 submissionId
      const submissionId = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c =>
            (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)
          )

      const payload = {
        companyName: companyName.trim() || 'Engineering Dept',
        contactName: contactName.trim() || email.split('@')[0],
        email: email.trim(),
        application: application,
        requirement: requirement.trim().length >= 10
          ? requirement.trim()
          : `${requirement.trim()} - Project evaluation for ${product.name}`,
        consent,
        productId: String(product.id),
        submissionId
      }

      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (res.ok && data.ok) {
        setSubmitted(true)
        // 自动触发完整版 PDF 下载（无 302 重定向）
        setTimeout(() => {
          const a = document.createElement('a')
          a.href = fullDatasheetUrl
          a.download = `${product.slug || 'product'}-full-datasheet.pdf`
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
        }, 800)
      } else {
        setErrorMessage(data.error || (isEn ? 'Submission failed, please try again.' : '提交失败，请检查输入后重试。'))
      }
    } catch (err: any) {
      setErrorMessage(err.message || (isEn ? 'Network error, please try again.' : '网络错误，请稍后重试。'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="datasheet-gate-dialog fixed inset-0 z-[3000] flex h-dvh w-screen max-h-none max-w-none items-center justify-center overflow-y-auto m-0 border-0 bg-transparent p-4 text-inherit [&::backdrop]:bg-black/80 [&::backdrop]:backdrop-blur-md"
      aria-labelledby="datasheet-gate-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose()
      }}
    >
      <div
        className="relative w-full max-w-lg bg-[#0B132B] border border-[#1E293B] rounded-2xl p-6 sm:p-8 shadow-2xl text-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 关闭按钮 */}
        <button
          type="button"
          onClick={onClose}
          data-modal-autofocus
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800/60 transition-colors"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {!submitted ? (
          <>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
                <Lock size={20} />
              </div>
              <div>
                <span className="text-xs font-bold text-sky-400 tracking-wider uppercase">
                  {isEn ? 'Confidential Engineering Asset' : '保密工程技术资料'}
                </span>
                <h3 id="datasheet-gate-title" className="text-lg font-bold text-white leading-tight">
                  {isEn ? 'Download Full Technical Datasheet' : '获取完整技术规格书与引脚规范'}
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
              {isEn
                ? `Includes comprehensive AC/DC electrical timing, FBGA pinout layout, ball assignment, firmware register configurations, and thermal dissipation guidelines for ${product.name}.`
                : `包含 ${product.name} 的全部交直流电气特性时序、FBGA 球位引脚排列定义、固件寄存器配置与散热设计指南。`}
            </p>

            {errorMessage && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-xs text-red-400">
                <AlertCircle size={15} className="flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {isEn ? 'Business Email (Corporate Work Email) *' : '企业工作邮箱 *'}
                </label>
                <input
                  type="email"
                  required
                  placeholder={isEn ? 'name@company.com' : 'engineer@company.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#070D1D] border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isEn ? 'Company / Organization *' : '公司名称 *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEn ? 'e.g. Acme Robotics Ltd.' : '如：智控创新科技有限公司'}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#070D1D] border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    {isEn ? 'Contact Name / Title' : '联系人 / 职位'}
                  </label>
                  <input
                    type="text"
                    placeholder={isEn ? 'e.g. Alex (Hardware FAE)' : '如：张工 (硬件开发)'}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#070D1D] border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {isEn ? 'Target Application Domain *' : '应用行业与产品场景 *'}
                </label>
                <select
                  value={application}
                  onChange={(e) => setApplication(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-[#070D1D] border border-slate-700/80 rounded-lg text-sm text-white focus:outline-none focus:border-sky-500 transition-all"
                >
                  <option value="industrial">{isEn ? 'Industrial Computing & Automation (工控机/自动化)' : '工业控制与边缘计算'}</option>
                  <option value="automotive">{isEn ? 'Automotive & Telematics (智能座舱/ADAS/车联网)' : '汽车电子与智能座舱'}</option>
                  <option value="security">{isEn ? 'Security & Video Surveillance (安防监控/NVR)' : '安防监控与视觉记录'}</option>
                  <option value="medical">{isEn ? 'Medical Instruments (精密医疗设备)' : '医疗精密仪器'}</option>
                  <option value="consumer">{isEn ? 'Smart Hardware & IoT (消费电子/智能穿戴)' : '智能物联网与便携终端'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {isEn ? 'Design Scope / Estimated Annual Volume *' : '选型项目与预估年用量 *'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#070D1D] border border-slate-700/80 rounded-lg text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all"
                />
              </div>

              <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-400">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-1 accent-sky-500"
                />
                <span>
                  {isEn ? 'I agree that the submitted information may be used to respond to this request, as described in the ' : '我同意所提交信息用于处理本次资料申请，详见'}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="text-sky-400 underline">
                    {isEn ? 'Privacy Policy' : '隐私政策'}
                  </a>。
                </span>
              </label>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !consent}
                  className="w-full py-3 px-4 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>{isEn ? 'Authorizing Download...' : '正在验证授权...'}</span>
                  ) : (
                    <>
                      <span>{isEn ? 'Unlock Full Datasheet (Instant PDF)' : '立即解锁完整规格书 (PDF)'}</span>
                      <Download size={16} />
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 mt-2">
                <ShieldCheck size={13} className="text-emerald-400" />
                <span>
                  {isEn
                    ? 'Strict NDA-grade data privacy. Verified engineers receive instant access.'
                    : '严格保护企业商业隐私，技术选型线索直达原厂资深 FAE 工程师。'}
                </span>
              </div>
            </form>
          </>
        ) : (
          <div className="py-8 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              {isEn ? 'Authorization Approved' : '规格书授权已通过'}
            </h3>
            <p className="text-sm text-slate-300 max-w-sm mx-auto mb-6 leading-relaxed">
              {isEn
                ? 'Your download should begin automatically. If not, please click the button below to retrieve the PDF.'
                : '完整版引脚电气规格书已开始自动下载。如未自动弹出，请点击下方按钮直接保存。'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={fullDatasheetUrl}
                download={`${product.slug}-full-datasheet.pdf`}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-sky-500 hover:bg-sky-400 text-white font-semibold text-sm rounded-xl shadow-md transition-all"
              >
                <Download size={16} />
                <span>{isEn ? 'Direct Download PDF' : '手动下载 PDF'}</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition-all"
              >
                {isEn ? 'Close Window' : '完成关闭'}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
