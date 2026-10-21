import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())

async function main() {
  const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
  const password = process.env.LOCAL_TEST_PASSWORD || 'c08d65c3-2311-440d-ae81-92f62e673e12e209e1ef-ea14-41de-9e8b-4363931b57fdAa1!'

  // 1. 登录获取 token
  const loginRes = await fetch('http://127.0.0.1:3100/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })

  const loginData = await loginRes.json()
  const token = loginData.token
  if (!token) {
    console.error('Login failed:', loginData)
    process.exit(1)
  }
  console.log('Login successful')

  const slug = 'emmc-vs-ufs-embedded-storage-iot-design-guide'
  const title = 'eMMC vs. UFS: Which Embedded Storage is Right for Your Next IoT Design?'
  const excerpt = 'Comparing eMMC 5.1 and UFS 2.2/3.1 in sequential/random R/W speed, power efficiency, pinout complexity, and cost-per-GB for industrial and IoT hardware engineers.'

  const blogMarkdown = `# eMMC vs. UFS: Which Embedded Storage is Right for Your Next IoT Design?

When designing connected hardware, industrial edge gateways, and automotive smart cockpits, choosing the right non-volatile storage architecture is a pivotal engineering decision. For years, **eMMC (Embedded MultiMediaCard)** has been the de facto standard for cost-efficient embedded memory. However, the rise of **UFS (Universal Flash Storage)**—with high-speed differential serial interfaces—has dramatically shifted the performance landscape.

---

## 1. Architectural Foundations: Half-Duplex vs. Full-Duplex

The fundamental difference between eMMC 5.1 and UFS 2.2 / 3.1 lies at the physical and link layer:

* **eMMC 5.1 (JESD84-B51)**: Uses a legacy parallel bus architecture (up to 8 bits). It operates in **Half-Duplex mode**, meaning read and write operations cannot happen simultaneously on the bus. The maximum theoretical throughput is capped at 400 MB/s (HS400 mode).
* **UFS (JESD220E)**: Operates over **MIPI M-PHY serial differential signaling** combined with the UniPro protocol stack. Crucially, UFS is **Full-Duplex**, allowing concurrent bidirectional data streaming with SCSI Command Queuing (SCQ) up to 32 concurrent commands.

### Parametric Comparison Matrix
| Architecture Metric | eMMC 5.1 | UFS 2.2 | UFS 3.1 |
| :--- | :--- | :--- | :--- |
| **Interface Standard** | JEDEC JESD84-B51 | JEDEC JESD220C | JEDEC JESD220E |
| **Bus Signaling** | 8-bit Parallel (Single-ended) | Serial Differential (LVDS) | Serial Differential (LVDS Gear 4) |
| **Duplex Capability** | Half-Duplex | Full-Duplex (2-Lane) | Full-Duplex (2-Lane) |
| **Max Bus Bandwidth** | 400 MB/s | 1,200 MB/s | 2,900 MB/s |
| **Command Queuing** | CMD Queue (32 tasks) | SCSI Command Queue (32) | SCSI Command Queue + HPB |
| **Operating Temp** | -40°C ~ +85°C / +105°C | -40°C ~ +85°C | -40°C ~ +105°C (AEC-Q100) |
| **Target SoC Tier** | Cortex-A7/A53/RK3568 | Cortex-A55/A76/Qualcomm | High-End Edge AI / ADAS |

---

## 2. Power Consumption in Battery & Thermal-Constrained Devices

A common misconception among hardware designers is that higher bandwidth automatically translates to higher battery drain. In reality:

1. **Energy-Per-Bit Efficiency**: Because UFS 2.2/3.1 transfers large data bursts significantly faster, the device returns to low-power deep-sleep states much quicker (**Race-to-Sleep**). This reduces total active milliampere-hours (mAh) consumed during heavy operations like OS boot or OTA firmware updates.
2. **Deep Sleep & Standby**: Both FORESEE industrial eMMC and UFS modules support microamp-level sleep modes, making both suitable for smart energy meters, battery-powered wearables, and solar-assisted IoT nodes.

---

## 3. PCB Layout, Signal Integrity, and Pinout Considerations

* **eMMC 153-Ball FBGA (11.5x13mm)**: Operates at 200 MHz bus clock. Signal trace length matching is critical across all 8 parallel data lines (DAT0-DAT7), CMD, and CLK.
* **UFS 153/254-Ball FBGA**: Operates at high gigahertz differential frequencies (up to 5.8 Gbps per lane in Gear 4). It requires strict 100Ω differential impedance routing, ground reference plane stitching, and length matching on differential pairs.

---

## 4. Engineering Checklist: How to Decide

* **Choose Industrial eMMC 5.1 if**:
  * Your bill-of-materials (BOM) cost-per-gigabyte is your primary design constraint.
  * Your host processor (e.g., NXP i.MX6/8, Rockchip RK3566/RK3568) only has native SD/eMMC controllers.
  * Your boot time and logging requirements are moderate (<250 MB/s).
* **Choose Automotive / Industrial UFS if**:
  * You are running edge AI vision models, multi-camera ADAS, or Android Automotive OS.
  * Cold boot times must be under 3 seconds.
  * Your system demands high random IOPS (up to 100K+ IOPS) for continuous multi-thread database logging.

---

## 5. FORESEE Industrial Storage Support & Direct FAE Verification

FORESEE provides customized firmware profiling, AEC-Q100 Grade 2/3 validation, and pSLC high-endurance modes for both eMMC 5.1 and UFS solutions. 

[Explore eMMC 5.1 Solutions](/products/emmc) | [Explore UFS Solutions](/products/ufs) | [Request Engineering Samples & Datasheets](/inquiry)
`

  const content = {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          version: 1,
          children: [
            {
              type: 'text',
              text: blogMarkdown,
              version: 1,
              format: 0,
              detail: 0,
              mode: 'normal',
              style: ''
            }
          ],
          direction: null,
          format: '',
          indent: 0
        }
      ],
      direction: null,
      format: '' as const,
      indent: 0,
      version: 1
    }
  }

  // 2. 查重
  const searchRes = await fetch(`http://127.0.0.1:3100/api/posts?where[slug][equals]=${slug}`, {
    headers: { Authorization: `JWT ${token}` }
  })
  const searchData = await searchRes.json()

  if (searchData.docs && searchData.docs.length > 0) {
    const existingId = searchData.docs[0].id
    const updateRes = await fetch(`http://127.0.0.1:3100/api/posts/${existingId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `JWT ${token}`
      },
      body: JSON.stringify({
        title,
        excerpt,
        content,
        _status: 'published',
        publishedAt: new Date().toISOString()
      })
    })
    console.log('Updated existing post via REST API:', updateRes.status)
  } else {
    const createRes = await fetch('http://127.0.0.1:3100/api/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `JWT ${token}`
      },
      body: JSON.stringify({
        title,
        slug,
        excerpt,
        content,
        _status: 'published',
        publishedAt: new Date().toISOString()
      })
    })
    const createData = await createRes.json()
    console.log('Created new post via REST API:', createRes.status, createData.doc ? createData.doc.id : createData)
  }
}

main().catch(console.error)
