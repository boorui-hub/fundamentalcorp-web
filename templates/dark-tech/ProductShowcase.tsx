'use client'
import {useState} from 'react'
import Link from 'next/link'
import {ArrowRight,Cpu,Layers,Thermometer,CheckCircle2} from 'lucide-react'
import ChipImageExplorer from '@/components/products/ChipImageExplorer'
import type {Product} from '@/payload-types'
import {seriesContent} from './industry'
import {useI18n} from './i18n'

export default function ProductShowcase({products}:{products:Product[]}){
  const {t, locale} = useI18n()
  const categories=['eMMC','UFS','SPI NAND'].filter(c=>products.some(p=>p.category===c))
  const [selected,setSelected]=useState(categories[0]||'eMMC')
  const category=categories.includes(selected)?selected:categories[0]
  const product=products.find(p=>p.category===category)
  const copy=seriesContent[category]

  if(!product||!copy)return (
    <div className="p-8 text-center text-gray-500">
      {locale === 'zh' ? '产品资料整理中。' : (locale === 'vi' ? 'Đang cập nhật tài liệu sản phẩm.' : 'Product documents are being prepared.')}
      <Link href="/inquiry" className="text-[#0066FF] underline ml-1">
        {locale === 'zh' ? '咨询选型' : (locale === 'vi' ? 'Tư vấn sản phẩm' : 'Contact for Inquiries')}
      </Link>
    </div>
  )

  const seriesSuffix = locale === 'zh' ? ' 系列' : (locale === 'vi' ? ' Dòng' : ' Series')
  const specInterfaceLabel = t('pd.spec_standard', '接口规范')
  const specCapacityLabel = t('pd.storage_cap', '存储容量')
  const specTempLabel = t('pd.op_temp', '工作温度')
  const specPackageLabel = t('pd.pkg_form', '封装形态')

  const specInterfaceDefault = locale === 'zh' ? '标准兼容' : (locale === 'vi' ? 'Chuẩn tương thích' : 'Standard')
  const specCapacityDefault = locale === 'zh' ? '多容量可选' : (locale === 'vi' ? 'Nhiều mức dung lượng' : 'Multiple options')
  const specPackageDefault = locale === 'zh' ? '标准微封装' : (locale === 'vi' ? 'Đóng gói vi mô chuẩn' : 'Standard BGA/Package')

  const viewAllText = t('pd.view_all_series', `查看全部 ${category} 选型清单`).replace('{category}', category)
  const applySampleText = t('pd.apply_sample_arrow', '申请测试样品 →')

  return (
    <div className="product-showcase">
      {/* 选项卡切换 */}
      <div className="flex flex-wrap items-center gap-3 mb-8" aria-label="选择产品系列">
        {categories.map((c,i)=>(
          <button
            key={c}
            type="button"
            aria-pressed={c===category}
            onClick={()=>setSelected(c)}
            className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${c===category?'bg-[#0066FF] text-white shadow-md shadow-blue-500/25':'bg-gray-100 text-gray-600 hover:bg-gray-200/80 hover:text-gray-900'}`}
          >
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${c===category?'bg-white/20 text-white':'bg-gray-200 text-gray-500'}`}>0{i+1}</span>
            <span>{c}{seriesSuffix}</span>
          </button>
        ))}
      </div>

      {/* 产品主展示面板 */}
      <div className="rounded-3xl bg-white border border-gray-200/80 shadow-xl overflow-hidden p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center" key={category}>
        
        {/* 左侧 6 列：芯片交互查看器 */}
        <div className="lg:col-span-6 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100/60 rounded-2xl p-4 lg:p-6 border border-gray-100">
          <div className="w-full">
            <ChipImageExplorer
              product={product}
              image={product.image||(typeof product.series==='object'?product.series?.image:undefined)}
            />
          </div>
        </div>

        {/* 右侧 6 列：技术规格与中科创达风格参数卡 */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0066FF] uppercase tracking-wider mb-2">
            <span className="h-2 w-2 rounded-full bg-[#0066FF]"/>
            <span>{copy.en}</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-extrabold text-[#07182D] mb-3 leading-tight">
            {product.tagline||copy.headline}
          </h3>

          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            {(typeof product.series==='object'?product.series?.description:null)||product.description||copy.description}
          </p>

          {/* 核心参数卡片网格 */}
          <div className="grid grid-cols-2 gap-3.5 mb-6">
            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                <Cpu size={14} className="text-[#0066FF]"/>
                <span>{specInterfaceLabel}</span>
              </div>
              <div className="text-sm font-bold text-gray-900">{product.interface||specInterfaceDefault}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                <Layers size={14} className="text-[#0066FF]"/>
                <span>{specCapacityLabel}</span>
              </div>
              <div className="text-sm font-bold text-gray-900">{product.capacity||specCapacityDefault}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                <Thermometer size={14} className="text-[#0066FF]"/>
                <span>{specTempLabel}</span>
              </div>
              <div className="text-sm font-bold text-gray-900">{product.temperature||'-40°C ~ +105°C'}</div>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                <CheckCircle2 size={14} className="text-emerald-500"/>
                <span>{specPackageLabel}</span>
              </div>
              <div className="text-sm font-bold text-gray-900">{product.package||specPackageDefault}</div>
            </div>
          </div>

          {/* 底部行动按钮 */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={`/products?category=${encodeURIComponent(category)}`}
              className="rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white px-7 py-3 text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>{viewAllText}</span>
              <ArrowRight size={15}/>
            </Link>

            <Link
              href="/inquiry"
              className="text-xs sm:text-sm font-semibold text-[#07182D] hover:text-[#0066FF] transition-colors py-2 px-3"
            >
              {applySampleText}
            </Link>
          </div>
        </div>

      </div>
    </div>
  )
}
