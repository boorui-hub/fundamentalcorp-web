async function verify() {
  const res = await fetch('http://127.0.0.1:3100/products/emmc')
  console.log('HTTP Status:', res.status)
  const html = await res.text()

  const jsonLdRegex = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
  const match = html.match(jsonLdRegex)
  if (match) {
    try {
      const parsed = JSON.parse(match[1])
      console.log('=== Schema.org Verification ===')
      console.log('Type:', parsed['@type'])
      console.log('Name:', parsed.name)
      console.log('Brand:', parsed.brand?.name)
      console.log('Manufacturer:', parsed.manufacturer?.name)
      console.log('MPN:', parsed.mpn)
      console.log('Offers Availability:', parsed.offers?.availability)
      console.log('Additional Properties Count:', parsed.additionalProperty?.length)
      for (const p of parsed.additionalProperty || []) {
        console.log(` - ${p.name}: ${p.value}`)
      }
    } catch (e: any) {
      console.error('JSON-LD Parse Error:', e.message)
    }
  } else {
    console.log('JSON-LD not found')
  }

  console.log('\n=== Pure HTML Parametric Table Verification ===')
  console.log('Contains <table class="seo-parametric-matrix">:', html.includes('table class="seo-parametric-matrix"'))
  console.log('Contains FEMDME032G-A8A58:', html.includes('FEMDME032G-A8A58'))
  console.log('Contains JESD84-B51:', html.includes('JESD84-B51'))
  console.log('Contains FBGA 153 Ball:', html.includes('FBGA 153 Ball'))
  console.log('Contains AEC-Q100:', html.includes('AEC-Q100'))
  console.log('Contains IATF 16949:', html.includes('IATF 16949'))
  console.log('Contains Part Number (MPN) table header:', html.includes('Part Number'))
}

verify()
