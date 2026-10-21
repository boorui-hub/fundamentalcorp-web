import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'

interface RichTextProps {
  data: SerializedEditorState | any
  className?: string
}

export function RichText({ data, className }: RichTextProps) {
  if (!data) return null
  return <LexicalRichText data={data} className={className} />
}
