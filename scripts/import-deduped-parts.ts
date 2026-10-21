process.env.NODE_ENV = 'production'
import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

/* 去重后按类型导入 XLSX 料号：只建「草稿」记录（料号 + 分类），
   不填参数、不发布——规格书到位核对参数后再发布。可重复执行（按 modelNumber 去重）。 */

type Cat = 'eMMC' | 'UFS' | 'SPI NAND' | 'LPDDR' | 'ePOP' | 'Parallel NAND'

const PARTS: Array<[string, Cat]> = [
  // eMMC
  ['FEMDNN032G-C9A55', 'eMMC'],
  ['FEMDNN064G-A3A56', 'eMMC'],
  ['FEMDNN064G-C9A61', 'eMMC'],
  ['FEMDNN064G-C9C99', 'eMMC'],
  ['FEMDNN128G-C9C76', 'eMMC'],
  ['FEMDNN256G-C9C76', 'eMMC'],
  ['FEMDNN512G-C9C76', 'eMMC'],
  ['FEM6NN064G-A3N11', 'eMMC'],
  ['FEMJNM032G-58C29', 'eMMC'],
  ['KMDH6001DM_B422', 'eMMC'],
  // UFS
  ['FEUDNN064G-C2G07', 'UFS'],
  ['FEUDNN128G-C2A56', 'UFS'],
  ['FEUDNN128G-C2G07', 'UFS'],
  ['FEUDNN256G-C2G07', 'UFS'],
  ['FEUDNN256G-R9N33', 'UFS'],
  // SPI NAND
  ['F35SQA001G-WWT', 'SPI NAND'],
  ['F35SQA512M-VWR', 'SPI NAND'],
  ['F35SQA512M-WWT', 'SPI NAND'],
  ['F35SQB001G-VWR', 'SPI NAND'],
  ['F35SQB001G-WWT', 'SPI NAND'],
  ['F35SQB002G-WWT', 'SPI NAND'],
  ['F35SQB004G-WWT', 'SPI NAND'],
  ['F35SQB512M-VWR', 'SPI NAND'],
  ['F35UQA001G-WWR', 'SPI NAND'],
  ['F35UQA512M-WWR', 'SPI NAND'],
  ['F35UQA512M-WWT', 'SPI NAND'],
  // LPDDR
  ['FLXC2002G-26', 'LPDDR'],
  ['FLXC2002G-N2', 'LPDDR'],
  ['FLXC2004G-N1', 'LPDDR'],
  ['FLXC4003G-W7', 'LPDDR'],
  ['FLXC4004G-W6', 'LPDDR'],
  ['FLXC4006G-20', 'LPDDR'],
  ['FLXC4006G-49', 'LPDDR'],
  ['FLXC4008G-30', 'LPDDR'],
  ['FLXW2004G-P1', 'LPDDR'],
  ['LXC2002G-26-AB', 'LPDDR'],
  ['LXC2004G-N1-AB', 'LPDDR'],
  ['LXC4003G-W7-AA', 'LPDDR'],
  ['LXC4004G-W6-AB', 'LPDDR'],
  ['LXC4008G-30-AA', 'LPDDR'],
  ['LXW2004G-P1-AB', 'LPDDR'],
  ['LXW4003G-X6-AA', 'LPDDR'],
  ['MLXC4004G-W6', 'LPDDR'],
  ['MLXW4003G-X6', 'LPDDR'],
  ['K4E6E304EB-EGCG', 'LPDDR'],
  ['K4E6E304EE-EGCE', 'LPDDR'],
  ['K4EBE304EB-EGCG', 'LPDDR'],
  ['MT52L1G32D4PG-107 WT:B', 'LPDDR'],
  ['MT52L512M32D2PF-107 WT:B', 'LPDDR'],
  ['H9CCNNNCLTMLAR-NUM', 'LPDDR'],
]

const slugify = (pn: string) => pn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function main() {
  const { getPayload } = await import('payload')
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })

  let created = 0
  let skipped = 0
  const createdIds: Record<string, number> = {}

  for (const [pn, category] of PARTS) {
    const found = await payload.find({ collection: 'products', where: { modelNumber: { equals: pn } }, limit: 1 })
    if (found.totalDocs > 0) {
      console.log(`skip (exists): ${pn} -> id ${found.docs[0].id}`)
      skipped++
      continue
    }
    const doc = await payload.create({
      collection: 'products',
      data: {
        recordType: 'model',
        name: pn,
        slug: slugify(pn),
        category,
        modelNumber: pn,
        publicationStatus: 'draft',
        isSample: true,
        specificationsConfirmed: false,
      } as any,
    })
    createdIds[pn] = doc.id as number
    console.log(`created draft: ${pn} [${category}] -> id ${doc.id}`)
    created++
  }

  console.log(`\nDone. created=${created} skipped=${skipped} total=${PARTS.length}`)
  await payload.destroy()
}

main().catch((err) => {
  console.error('Import failed:', err)
  process.exit(1)
})
