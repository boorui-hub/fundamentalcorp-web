'use client'

import type {ComponentProps} from 'react'
import type {TemplatePages} from '../contracts'
import ProductLines from './ProductLines'

export default function Products(props: ComponentProps<TemplatePages['Products']>) {
  return <ProductLines {...props} />
}
