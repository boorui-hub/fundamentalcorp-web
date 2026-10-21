async function main() {
  console.log('=== Checking Product Detail Pages ===')
  const testUrls = [
    'http://127.0.0.1:3100/products/femdme032g-a8a58',
    'http://127.0.0.1:3100/products/feudme128g-c8h09',
    'http://127.0.0.1:3100/products/f35sqa001g-wwt',
    'http://127.0.0.1:3100/products/emmc',
    'http://127.0.0.1:3100/products'
  ]

  for (const url of testUrls) {
    const res = await fetch(url)
    const html = await res.text()
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    console.log(`[URL] ${url}`)
    console.log(`  Status: ${res.status}`)
    console.log(`  Title: ${title}`)

    if (url.includes('femdme032g')) {
      console.log(`  Contains MPN FEMDME032G-A8A58: ${html.includes('FEMDME032G-A8A58')}`)
      console.log(`  Contains AEC-Q100 Grade 2: ${html.includes('AEC-Q100 Grade 2')}`)
      console.log(`  Contains Product Brief PDF: ${html.includes('foresee-industrial-emmc-5-1-product-brief.pdf')}`)
    } else if (url.includes('feudme128g')) {
      console.log(`  Contains MPN FEUDME128G-C8H09: ${html.includes('FEUDME128G-C8H09')}`)
      console.log(`  Contains UFS 3.1: ${html.includes('UFS 3.1')}`)
      console.log(`  Contains Product Brief PDF: ${html.includes('foresee-automotive-ufs-3-1-product-brief.pdf')}`)
    } else if (url.includes('f35sqa001g')) {
      console.log(`  Contains MPN F35SQA001G-WWT: ${html.includes('F35SQA001G-WWT')}`)
      console.log(`  Contains Quad SPI: ${html.includes('Quad SPI')}`)
      console.log(`  Contains Product Brief PDF: ${html.includes('foresee-spi-nand-flash-product-brief.pdf')}`)
    } else if (url.endsWith('/products')) {
      const match = html.match(/共\s*(\d+)\s*项/)
      console.log(`  Total Products in catalog: ${match ? match[1] : 'Found'}`)
    }
  }

  console.log('\n=== Checking PDF Downloads ===')
  const pdfFiles = [
    'foresee-automotive-emmc-grade2-datasheet.pdf',
    'foresee-automotive-ufs-3-1-full-datasheet.pdf',
    'foresee-spi-nand-flash-full-datasheet.pdf',
    'foresee-industrial-emmc-5-1-product-brief.pdf',
    'foresee-automotive-ufs-3-1-product-brief.pdf',
    'foresee-spi-nand-flash-product-brief.pdf'
  ]
  for (const f of pdfFiles) {
    const res = await fetch('http://127.0.0.1:3100/downloads/' + f)
    console.log(`[PDF] ${f} -> status: ${res.status}, type: ${res.headers.get('content-type')}, bytes: ${res.headers.get('content-length')}`)
  }
}

main().catch(console.error)
