import type { CollectionConfig } from 'payload'
import { contentAccess, admin, publishedAccess } from '../lib/access'
import { publicationField, imageField, contentVersions, withSidebar, rowActionsField } from './content-fields'

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: {
    singular: '文章',
    plural: '文章',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['image', 'title', 'category', 'publicationStatus', 'publishedAt', 'rowActions'],
    group: '内容',
    description: '博客与技术文章：技术洞察、应用笔记与公司动态。拖动行首手柄可调整前台显示顺序。',
    listSearchableFields: ['title', 'slug'],
    components: {
      beforeListTable: ['/components/admin/ContentSelectionBar#ContentSelectionBar'],
    },
  },
  /* 列表拖拽排序：Payload 会加一个隐藏的 _order 分数索引字段，
     前台 siteArticles 按它排序，所以后台的顺序就是站点上的顺序。 */
  orderable: true,
  access: {
    read: publishedAccess,
    create: contentAccess,
    update: contentAccess,
    delete: admin,
  },
  versions: contentVersions,
  fields: [
    withSidebar(imageField('image', '文章封面', 'news', '/components/admin/CoverCell#CoverCell')),
    withSidebar(publicationField),
    {
      name: 'title',
      label: '标题',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      label: '页面路径',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'category',
      label: '分类',
      type: 'select',
      options: ['技术洞察', '公司动态', '应用笔记'],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'summary',
      label: '摘要',
      type: 'textarea',
      admin: {
        description: '列表页与首页卡片显示的摘要，建议 60-120 字',
      },
    },
    {
      name: 'content',
      label: '正文',
      type: 'richText',
    },
    {
      name: 'publishedAt',
      label: '发布时间',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'isSample',
      label: '示例内容',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
    },
    rowActionsField('/news'),
  ],
  defaultSort: '_order',
}
