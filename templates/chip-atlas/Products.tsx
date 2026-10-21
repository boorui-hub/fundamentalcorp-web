import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import Catalog from './Catalog'
import VisualIntro from './VisualIntro'
export default function Products(props:ComponentProps<TemplatePages['Products']>){return <><VisualIntro title="每一份数据，都有归处。" eyebrow="01 / MEMORY PORTFOLIO" description="探索 eMMC、UFS 与 SPI NAND。为您的设备找到合适的存储。"/><Catalog key={JSON.stringify(props.query)} {...props}/></>}