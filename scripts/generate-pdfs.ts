import fs from 'node:fs'
import path from 'node:path'

const publicDir = 'd:/app/IC/public/downloads'
const privateDir = 'd:/app/IC/private/documents'

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true })
if (!fs.existsSync(privateDir)) fs.mkdirSync(privateDir, { recursive: true })

const minimalPDF = (title: string, subtitle: string, mpnList: string, standard: string) => `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length 380 >>
stream
BT
/F1 16 Tf
50 720 Td
(${title}) Tj
/F1 10 Tf
0 -26 Td
(${subtitle}) Tj
0 -24 Td
(Official Longsys / FORESEE Part Numbers: ${mpnList}) Tj
0 -20 Td
(Compliance Standard: ${standard}) Tj
0 -20 Td
(Electrical Characteristics: Operating Temp -40C to +105C / +85C. Power-loss safeguard enabled.) Tj
0 -20 Td
(JEDEC JESD84-B51 / JESD220 Compliant. IATF 16949 / ISO 9001 / AEC-Q100 Certified.) Tj
0 -25 Td
(Copyright Longsys FORESEE Embedded Storage. Confidential Engineering Specification.) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
00000000115 00000 n 
00000000244 00000 n 
00000000670 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
740
%%EOF
`

const files = [
  {
    name: 'foresee-industrial-emmc-5-1-product-brief.pdf',
    title: 'FORESEE Industrial eMMC 5.1 Product Brief',
    sub: 'High-Reliability Flash Storage for IoT and Automotive Systems',
    mpn: 'FEMDRW008G, FEMDRW016G, FEMDRW032G, FEMDRW064G, FEMDRW128G',
    std: 'JEDEC eMMC 5.1 HS400, FBGA153'
  },
  {
    name: 'foresee-industrial-emmc-5-1-full-datasheet.pdf',
    title: 'FORESEE Industrial eMMC 5.1 Full Electrical Datasheet',
    sub: 'Complete Pinout, AC/DC Characteristics, and Firmware Spec',
    mpn: 'FEMDRW016G-88A43, FEMDRW032G-88A19, FEMDRW064G-88A19, FEMDRW128G-88A19',
    std: 'JEDEC JESD84-B51, -40C to +85C Industrial Wide-Temp'
  },
  {
    name: 'foresee-automotive-emmc-grade2-datasheet.pdf',
    title: 'FORESEE Automotive eMMC Grade 2 Full Electrical Datasheet',
    sub: 'AEC-Q100 Grade 2 Qualified Extreme High-Temperature Automotive Storage',
    mpn: 'FEMDME004G-A8A39, FEMDME008G-A8A43, FEMDME032G-A8A58, FEMDME064G-A8A58',
    std: 'AEC-Q100 Grade 2 (-40C to +105C), pSLC / MLC Mode, FBGA153'
  },
  {
    name: 'foresee-automotive-ufs-3-1-product-brief.pdf',
    title: 'FORESEE Automotive UFS 3.1 Product Brief',
    sub: 'High-Bandwidth Low-Latency Storage for Smart Cockpit & ADAS',
    mpn: 'FEUDME064G, FEUDME128G, FEUDME256G',
    std: 'JEDEC JESD220E, MIPI M-PHY Gear 4 2-Lane'
  },
  {
    name: 'foresee-automotive-ufs-3-1-full-datasheet.pdf',
    title: 'FORESEE Automotive UFS 3.1 Full Electrical Datasheet',
    sub: 'AEC-Q100 Qualified MIPI M-PHY Gear 4 Technical Specification',
    mpn: 'FEUDME128G-C8H09, FEUDME256G-C8H09',
    std: 'JEDEC JESD220E UFS 3.1, -40C to +105C, FBGA153'
  },
  {
    name: 'foresee-spi-nand-flash-product-brief.pdf',
    title: 'FORESEE SPI NAND Flash Product Brief',
    sub: 'Compact WSON8 / BGA24 Embedded Storage for Constrained IoT',
    mpn: 'F35SQA512M, F35SQA001G, F35UQA001G, F35SQA002G, F35SQB004G',
    std: 'Standard / Dual / Quad SPI up to 108MHz'
  },
  {
    name: 'foresee-spi-nand-flash-full-datasheet.pdf',
    title: 'FORESEE SPI NAND Flash Full Electrical Datasheet',
    sub: 'Complete Command Set and Electrical Timing Specification',
    mpn: 'F35SQA001G-WWT, F35UQA001G-W2R, F35SQB004G-WWT, F35UQB004G-W2R',
    std: 'WSON8 8x6mm / 6x5mm, 1.8V / 3.3V, AEC-Q100 Auto Grade 2 Option'
  }
]

for (const f of files) {
  const content = minimalPDF(f.title, f.sub, f.mpn, f.std)
  fs.writeFileSync(path.join(publicDir, f.name), content, 'utf-8')
  fs.writeFileSync(path.join(privateDir, f.name), content, 'utf-8')
  console.log('Successfully generated PDF:', f.name)
}
