/* Standard storage (SSD / DDR / Micro SD / SD) content derived from the
   standard-storage product catalogue (PPT). No model numbers or brand claims
   are invented; values come from the catalogue parameter pages, and obvious
   typos are normalised. vi falls back to en. */

export type StandardStorageLocale = 'zh' | 'en' | 'vi'

type L = { zh: string; en: string }
const L = (zh: string, en: string): L => ({ zh, en })

export type StorageSpecKey =
  | 'capacity'
  | 'interface'
  | 'speedClass'
  | 'read'
  | 'write'
  | 'formFactor'
  | 'frequency'
  | 'voltage'
  | 'temperature'
  | 'dimensions'
  | 'weight'

export type StorageSeries = {
  name: L
  tagline?: L
  specs: Partial<Record<StorageSpecKey, string>>
  features?: L[]
  scenarios?: L[]
}

export type StorageGroup = {
  title: L
  desc?: L
  series: StorageSeries[]
}

export type StorageCategory = {
  id: string
  label: string
  title: L
  desc: L
  meta: L[]
  groups: StorageGroup[]
}

export type StandardStorageCopy = {
  eyebrow: string
  overviewTitle: L
  overviewSubtitle: L
  overviewDesc: L
  viewDetails: L
  backOverview: L
  otherCategories: L
  breadcrumbHome: L
  breadcrumbProducts: L
  title: string
  desc: string
  labels: Record<StorageSpecKey, string> & { features: string; scenarios: string }
  categories: StorageCategory[]
  disclaimer: string
  sampleCta: string
  consultCta: string
}

export const STORAGE_SPEC_ORDER: StorageSpecKey[] = [
  'capacity',
  'interface',
  'speedClass',
  'read',
  'write',
  'formFactor',
  'frequency',
  'voltage',
  'temperature',
  'dimensions',
  'weight',
]

const ZH: StandardStorageCopy = {
  eyebrow: 'STANDARD STORAGE',
  overviewTitle: L('标准存储', 'Standard Storage'),
  overviewSubtitle: L('高性能、可靠的内存与存储解决方案', 'High-Performance, Reliable Memory & Storage Solutions'),
  overviewDesc: L(
    'H-FLASH 标准存储产品线覆盖 SSD、DDR 内存条与 TF / SD 存储卡，面向笔记本、台式机、工业与消费设备的存储升级与扩容，可按容量、接口、速度等级、工作电压与温度范围进行选型。',
    'The H-FLASH standard storage line covers SSDs, DDR memory modules and TF / SD cards for storage upgrades across notebooks, desktops and industrial or consumer devices, selectable by capacity, interface, speed class, voltage and temperature range.',
  ),
  viewDetails: L('查看详情', 'View details'),
  backOverview: L('返回标准存储总览', 'Back to standard storage overview'),
  otherCategories: L('其他标准存储分类', 'Other standard storage lines'),
  breadcrumbHome: L('首页', 'Home'),
  breadcrumbProducts: L('产品中心', 'Products'),
  title: '标准存储产品矩阵',
  desc: '按产品类别查看系列规格、特性与应用场景，进入对应页面获取完整参数。',
  labels: {
    capacity: '容量',
    interface: '接口',
    speedClass: '速度等级',
    read: '读取速度',
    write: '写入速度',
    formFactor: '规格类型',
    frequency: '频率',
    voltage: '工作电压',
    temperature: '工作温度',
    dimensions: '产品尺寸',
    weight: '重量',
    features: '产品特性',
    scenarios: '应用场景',
  },
  categories: [
    {
      id: 'standard-storage-ssd',
      label: 'SSD',
      title: L('固态硬盘 SSD', 'SSD · Solid State Drives'),
      desc: L(
        '覆盖 2.5-inch SATA、M.2 SATA 与 M.2 PCIe Gen3.0 / Gen4.0 四种规格，采用无机械结构设计，抗震防摔，适合笔记本、台式机、一体机与数据中心等场景的存储升级。',
        'Four form factors — 2.5-inch SATA, M.2 SATA and M.2 PCIe Gen3.0 / Gen4.0 — with no moving parts, shock resistance and storage upgrades for notebooks, desktops, all-in-ones and data centres.',
      ),
      meta: [
        L('规格类型：2.5″ / M.2 2280', 'Form factors: 2.5″ / M.2 2280'),
        L('接口：SATA III / PCIe Gen3.0 · Gen4.0', 'Interface: SATA III / PCIe Gen3.0 · Gen4.0'),
      ],
      groups: [
        {
          title: L('SSD 系列', 'SSD series'),
          series: [
            {
              name: L('2.5-inch SATA SSD', '2.5-inch SATA SSD'),
              tagline: L('经典稳妥 · 升级首选', 'Proven reliability · upgrade-ready'),
              specs: {
                capacity: '128GB / 256GB / 512GB / 1TB',
                interface: 'SATA III (6Gb/s)',
                read: '500–550 MB/s',
                write: '500–600 MB/s',
                voltage: '3.3V ±5%',
                temperature: '0℃ ~ 70℃',
                dimensions: '100 × 70 × 7 mm',
                weight: '50 g',
              },
              features: [
                L('7mm 标准厚度，兼容绝大多数台式机与笔记本', '7 mm standard thickness, compatible with most desktops and notebooks'),
                L('SATA III 6Gb/s 即插即用，替换机械硬盘即可提升开机、软件加载与文件传输速度', 'Plug-and-play SATA III 6Gb/s; replaces an HDD to speed up boot, app loading and file transfers'),
                L('无机械结构，抗震防摔，适合移动与长时间使用环境', 'No moving parts, shock resistant, suited to mobile and long-term use'),
                L('支持掉电保护功能', 'Supports power-loss protection'),
              ],
            },
            {
              name: L('M.2 SATA SSD', 'M.2 SATA SSD'),
              tagline: L('小巧稳固 · 设备存储升级', 'Compact and solid · storage upgrade'),
              specs: {
                capacity: '128GB / 256GB / 512GB / 1TB / 2TB',
                interface: 'M.2 SATA (SATA III)',
                read: '500–550 MB/s',
                write: '400–470 MB/s',
                voltage: '3.3V ±5%',
                temperature: '-25℃ ~ 70℃',
                dimensions: '80 × 22 mm (M.2 2280)',
                weight: '6 g',
              },
              features: [
                L('SATA III 协议，兼容支持 M.2 SATA 接口的主板', 'SATA III protocol for motherboards with an M.2 SATA slot'),
                L('M.2 2280 形态，体积小巧，适合轻薄本与一体机', 'M.2 2280 form factor, compact for thin notebooks and all-in-ones'),
                L('缩短启动、加载与传输时间，兼顾容量、稳定性与功耗控制', 'Faster boot, loading and transfers with balanced capacity, stability and power'),
              ],
            },
            {
              name: L('M.2 PCIe Gen3.0 SSD', 'M.2 PCIe Gen3.0 SSD'),
              tagline: L('高速带宽 · 游戏创作', 'High bandwidth · gaming and creation'),
              specs: {
                capacity: '256GB / 512GB / 1TB',
                interface: 'PCIe 3.0 x4',
                read: '1900–2050 MB/s',
                write: '1200–1600 MB/s',
                voltage: '3.3V ±5%',
                temperature: '-25℃ ~ 70℃',
                dimensions: '80 × 22 mm',
                weight: '6 g',
              },
              features: [
                L('PCIe 3.0 x4 接口，缩短开机与载入时间', 'PCIe 3.0 x4 interface for faster boot and loading'),
                L('内部无机械结构，安静无噪音、防震耐摔', 'No moving parts: quiet, shock resistant and durable'),
                L('广泛兼容主流台式机与笔记本', 'Broad compatibility with mainstream desktops and notebooks'),
              ],
            },
            {
              name: L('M.2 PCIe Gen4.0 SSD', 'M.2 PCIe Gen4.0 SSD'),
              tagline: L('小巧省空间 · 轻薄设备优选', 'Space-saving · for thin devices'),
              specs: {
                capacity: '512GB / 1TB / 2TB',
                interface: 'PCIe 4.0 x4',
                read: '4000–7000 MB/s',
                write: '3000–5000 MB/s',
                voltage: '3.3V ±5%',
                temperature: '-25℃ ~ 70℃',
                dimensions: '80 × 22 mm',
                weight: '6 g',
              },
              features: [
                L('PCIe 4.0 NVMe 协议，带宽与读写速度大幅提升', 'PCIe 4.0 NVMe protocol with significantly higher bandwidth and throughput'),
                L('适合系统盘、大容量文件读写、设计与游戏场景', 'Suited to boot drives, large-file transfers, design and gaming'),
                L('直插主板，体积小、散热结构完善，适配台式机与高性能笔记本', 'Plugs directly into the motherboard; compact with a full heatsink design for desktops and high-performance notebooks'),
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'standard-storage-dram',
      label: 'DDR',
      title: L('DDR 内存条', 'DDR Memory Modules'),
      desc: L(
        '覆盖 DDR3 / DDR4 / DDR5，提供 SO-DIMM（笔记本、迷你主机与一体机）与 U-DIMM（台式机）两种规格，工作温度 -25℃ ~ 70℃。',
        'DDR3 / DDR4 / DDR5 in SO-DIMM (notebooks, mini PCs and all-in-ones) and U-DIMM (desktops) form factors, with a -25℃ ~ 70℃ operating temperature range.',
      ),
      meta: [
        L('DDR3 / DDR4 / DDR5', 'DDR3 / DDR4 / DDR5'),
        L('SO-DIMM & U-DIMM', 'SO-DIMM & U-DIMM'),
        L('-25℃ ~ 70℃', '-25℃ ~ 70℃'),
      ],
      groups: [
        {
          title: L('DDR3 内存', 'DDR3 memory'),
          series: [
            {
              name: L('DDR3 SO-DIMM（笔记本）', 'DDR3 SO-DIMM (notebook)'),
              tagline: L('低电压 · 旧平台扩容', 'Low voltage · legacy platform upgrade'),
              specs: {
                capacity: '4GB / 8GB',
                formFactor: 'SO-DIMM',
                frequency: '1333MHz / 1600MHz',
                voltage: '1.35V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '68 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('对应 DDR3 时代笔记本与小型主机，窄插槽适配', 'Fits DDR3-era notebooks and small-form-factor systems'),
                L('1.35V 工作电压，功耗与发热更低', '1.35V operating voltage for lower power and heat'),
                L('加装内存后可缓解内存不足导致的卡顿', 'Adding memory eases stuttering caused by insufficient RAM'),
              ],
            },
            {
              name: L('DDR3 U-DIMM（台式机）', 'DDR3 U-DIMM (desktop)'),
              tagline: L('台式机标准 · 稳定耐用', 'Desktop standard · stable and durable'),
              specs: {
                capacity: '4GB / 8GB',
                formFactor: 'U-DIMM',
                frequency: '1333MHz / 1600MHz',
                voltage: '1.5V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '133 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('对应 DDR3 台式机主板插槽，插入即识别', 'Matches DDR3 desktop motherboard slots for plug-and-detect use'),
                L('1.5V 标准版，按主板支持选配', '1.5V standard version, selected to match motherboard support'),
                L('严选原厂颗粒，兼容性强、稳定耐用', 'Selected original particles for strong compatibility and durability'),
              ],
            },
          ],
        },
        {
          title: L('DDR4 内存', 'DDR4 memory'),
          series: [
            {
              name: L('DDR4 SO-DIMM（笔记本）', 'DDR4 SO-DIMM (notebook)'),
              tagline: L('主流升级 · 低功耗', 'Mainstream upgrade · low power'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB',
                formFactor: 'SO-DIMM',
                frequency: '2400MHz / 2666MHz / 3200MHz',
                voltage: '1.2V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '68 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('适配绝大多数 DDR4 笔记本、迷你主机与一体机', 'Fits most DDR4 notebooks, mini PCs and all-in-ones'),
                L('1.2V 低电压设计，长时间移动办公更省电、机身更凉', '1.2V low-voltage design for cooler, more efficient mobile work'),
                L('加装或替换即可扩容，是商用轻薄本批量升级的标准件', 'Add or replace to expand capacity; a standard part for fleet notebook upgrades'),
              ],
            },
            {
              name: L('DDR4 U-DIMM（台式机）', 'DDR4 U-DIMM (desktop)'),
              tagline: L('主流装机 · 通用升级', 'Mainstream builds · universal upgrade'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB',
                formFactor: 'U-DIMM',
                frequency: '2400MHz / 2666MHz / 3200MHz',
                voltage: '1.2V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '133 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('覆盖主流 DDR4 主板，装机与升级通用', 'Covers mainstream DDR4 motherboards for new builds and upgrades'),
                L('工作电压降至 1.2V，相比 DDR3 功耗与发热明显下降', '1.2V operating voltage cuts power and heat versus DDR3'),
                L('提升 CPU 与内存之间的数据交换速度，改善系统整体性能', 'Faster CPU-to-memory data exchange improves overall system performance'),
              ],
            },
          ],
        },
        {
          title: L('DDR5 内存', 'DDR5 memory'),
          series: [
            {
              name: L('DDR5 SO-DIMM（笔记本）', 'DDR5 SO-DIMM (notebook)'),
              tagline: L('新一代平台 · 更低电压', 'New-generation platform · lower voltage'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB / 48GB',
                formFactor: 'SO-DIMM',
                frequency: '4800MHz / 5200MHz / 5600MHz / 6000MHz',
                voltage: '1.1V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '68 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('对应 DDR5 笔记本与新一代迷你主机', 'For DDR5 notebooks and new-generation mini PCs'),
                L('1.1V 更低电压，配合 PMIC 让高频率下的能耗控制更精细', '1.1V operation with PMIC for finer energy control at high frequencies'),
                L('颗粒内部自带纠错机制，提升长时间运行的数据可靠性', 'On-die error correction improves reliability during long runs'),
              ],
            },
            {
              name: L('DDR5 U-DIMM（台式机）', 'DDR5 U-DIMM (desktop)'),
              tagline: L('新一代平台标配', 'Standard for new-generation platforms'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB / 48GB',
                formFactor: 'U-DIMM',
                frequency: '4800MHz / 5200MHz / 5600MHz / 6000MHz',
                voltage: '1.1V',
                temperature: '-25℃ ~ 70℃',
                weight: '8 g',
              },
              features: [
                L('仅适配 DDR5 主板，禁止与 DDR4 混插', 'For DDR5 motherboards only; do not mix with DDR4'),
                L('板载电源管理芯片（PMIC），供电调节由内存自身完成，稳定性更可控', 'On-module PMIC handles power delivery itself for more controllable stability'),
                L('单条即双 32-bit 子通道，单条装机也能获得接近双通道的带宽表现', 'Two 32-bit sub-channels per module deliver near dual-channel bandwidth with a single DIMM'),
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'standard-storage-tf-sd',
      label: 'TF / SD',
      title: L('TF / SD 存储卡', 'TF / SD Memory Cards'),
      desc: L(
        '包含 Micro SD（TF）卡与标准 SD 卡，覆盖 C10 到 V90 速度等级，适合手机扩容、行车记录仪、运动相机、无人机、专业影像与监控等场景。',
        'Micro SD (TF) and standard SD cards spanning C10 to V90 speed classes, suited to phone expansion, dash cams, action cameras, drones, professional imaging and surveillance.',
      ),
      meta: [
        L('Micro SD (TF) & SD', 'Micro SD (TF) & SD'),
        L('速度等级：C10 至 V90', 'Speed class: C10 to V90'),
      ],
      groups: [
        {
          title: L('Micro SD Card（TF 卡）', 'Micro SD Card (TF)'),
          desc: L(
            '面向手机扩容、行车记录仪、运动相机、无人机与办公设备等移动存储场景，支持循环写入与长时间稳定运行。',
            'For phone expansion, dash cams, action cameras, drones and office devices, with sustained rewrite and long-term stable operation.',
          ),
          series: [
            {
              name: L('Dazzling Black', 'Dazzling Black'),
              tagline: L('稳定高清 · 性价比优选', 'Reliable HD · value choice'),
              specs: {
                capacity: '8GB / 16GB / 32GB / 64GB / 128GB',
                speedClass: 'Class 10 | U1',
                read: '50 MB/s',
                write: '15 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('Class 10 速度标准，兼顾兼容性与稳定性', 'Class 10 speed class with balanced compatibility and stability'),
                L('支持循环录制，适合 MP3、音响等设备长时间存储', 'Supports loop recording and long-term storage in MP3 players and speakers'),
                L('内置 ECC 纠错机制，降低数据读写出错概率', 'Built-in ECC lowers read/write error rates'),
                L('抗震静音、防潮耐温，即插即用识别迅速', 'Shock resistant and quiet, moisture and temperature tolerant, plug-and-play'),
              ],
              scenarios: [
                L('儿童相机', 'Kids’ cameras'),
                L('手机扩容', 'Phone expansion'),
                L('音响', 'Audio devices'),
                L('电子书', 'E-readers'),
              ],
            },
            {
              name: L('Platinum', 'Platinum'),
              tagline: L('高速起步 · 轻松驾驭 4K', 'Fast start · 4K ready'),
              specs: {
                capacity: '32GB / 64GB / 128GB / 256GB',
                speedClass: 'A1 | U3',
                read: '60 MB/s',
                write: '30 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('U3 等级保底持续写入 30MB/s，保障连续写入稳定', 'U3 class guarantees sustained writes of 30 MB/s'),
                L('支持入门 4K 视频拍摄，高速连拍响应更快', 'Supports entry-level 4K video and faster burst shooting'),
                L('适合运动相机、无人机与行车记录仪等设备', 'Suited to action cameras, drones and dash cams'),
              ],
              scenarios: [
                L('手机平板', 'Phones and tablets'),
                L('行车记录仪', 'Dash cams'),
                L('游戏机', 'Game consoles'),
                L('无人机', 'Drones'),
              ],
            },
            {
              name: L('Black Gold', 'Black Gold'),
              tagline: L('视频级稳定 · 长录制不掉帧', 'Video-grade stability · no dropped frames'),
              specs: {
                capacity: '32GB / 64GB / 128GB / 256GB / 512GB / 1TB',
                speedClass: 'V30 | U3',
                read: '150 MB/s',
                write: '100 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('V30 专为 4K 视频长时间稳定录制优化，连续写入不易掉帧', 'V30 tuned for long 4K recording with steady sustained writes'),
                L('支持运动相机、行车记录仪与监控设备循环录制', 'Supports loop recording in action cameras, dash cams and surveillance devices'),
                L('ECC 纠错与稳定主控配合，降低数据出错风险', 'ECC and a stable controller reduce data error risk'),
              ],
              scenarios: [
                L('车载录像', 'In-car recording'),
                L('4K 视频拍摄', '4K video'),
                L('无人机', 'Drones'),
                L('监控摄像头', 'Surveillance cameras'),
              ],
            },
            {
              name: L('Silver Black', 'Silver Black'),
              tagline: L('专业创作 · 高性能之选', 'Professional creation · high performance'),
              specs: {
                capacity: '64GB / 128GB / 256GB / 512GB',
                speedClass: 'V60 | U3',
                read: '150 MB/s',
                write: '100 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('V60 保底持续写入 100MB/s，面向高帧率、高码流影像录制', 'V60 guarantees 100 MB/s sustained writes for high-frame-rate, high-bitrate video'),
                L('支持高帧率视频拍摄，减少写入压力与掉帧风险', 'Handles high-frame-rate capture with lower write pressure and drop risk'),
                L('适合专业相机、航拍与影像创作等较高要求场景', 'For professional cameras, aerial capture and demanding creative work'),
              ],
              scenarios: [
                L('影视素材', 'Film and video footage'),
                L('高帧率视频', 'High-frame-rate video'),
                L('专业相机', 'Professional cameras'),
                L('航拍', 'Aerial photography'),
              ],
            },
          ],
        },
        {
          title: L('SD Card（SD 卡）', 'SD Card'),
          desc: L(
            '支持 UHS 高速总线，带写保护开关，适配单反、微单、摄像机与笔记本读卡槽；具备 V 视频速度等级，长时间录制不掉帧。',
            'UHS high-speed bus support and a write-protect switch for DSLRs, mirrorless cameras, camcorders and laptop card readers; V video speed classes keep long recordings intact.',
          ),
          series: [
            {
              name: L('SILVER PLUS', 'SILVER PLUS'),
              tagline: L('长录工作 · 连续写入能力', 'Long recording · sustained writes'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB / 64GB / 128GB',
                speedClass: 'U3',
                read: '60 MB/s',
                write: '30 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('满足最低持续写入 30MB/s，可稳定进行 4K 录制', 'Meets a 30 MB/s minimum sustained write for stable 4K recording'),
                L('标准 SD 接口，覆盖微单、运动相机、无人机与掌机', 'Standard SD interface for mirrorless cameras, action cameras, drones and handhelds'),
                L('随机读写表现较好，连拍后缓存释放更快', 'Strong random performance with faster buffer clearing after bursts'),
              ],
              scenarios: [
                L('高速传输', 'High-speed transfer'),
                L('运动相机', 'Action cameras'),
                L('无人机', 'Drones'),
                L('游戏机', 'Game consoles'),
              ],
            },
            {
              name: L('BLUE PLUS', 'BLUE PLUS'),
              tagline: L('4K 起步 · 多设备通用', '4K starter · multi-device'),
              specs: {
                capacity: '32GB / 64GB / 128GB / 256GB / 512GB',
                speedClass: 'V30',
                read: '60 MB/s',
                write: '30 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('专为长时间 4K 视频设计，录制不掉帧，功耗与稳定性平衡', 'Designed for long 4K recording without dropped frames, balancing power and stability'),
                L('降低录制中途报错与素材丢失风险', 'Reduces mid-recording errors and footage loss'),
                L('支持微单、运动相机、无人机、掌机等设备', 'Supports mirrorless cameras, action cameras, drones and handhelds'),
              ],
              scenarios: [
                L('车载监控', 'In-car monitoring'),
                L('4K 不掉帧', '4K without frame drops'),
                L('无人机', 'Drones'),
                L('游戏机', 'Game consoles'),
              ],
            },
            {
              name: L('GOLD PLUS', 'GOLD PLUS'),
              tagline: L('高码任务 · 高帧率素材', 'High-bitrate · high-frame-rate footage'),
              specs: {
                capacity: '64GB / 128GB / 256GB / 512GB',
                speedClass: 'V60',
                read: '150 MB/s',
                write: '100 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('V60 对应 UHS-II 总线接口，传输上限远高于 UHS-I', 'V60 with UHS-II bus interface for much higher transfer ceilings than UHS-I'),
                L('连续写入稳定，支撑 4K 高帧率与机内高码流素材', 'Stable sustained writes for 4K high-frame-rate and high-bitrate footage'),
                L('适合专业微单、摄像机与航拍器', 'For professional mirrorless cameras, camcorders and aerial platforms'),
              ],
              scenarios: [
                L('航拍器', 'Aerial platforms'),
                L('4K 高帧率', '4K high frame rate'),
                L('专业微单', 'Professional mirrorless'),
                L('摄像机', 'Camcorders'),
              ],
            },
            {
              name: L('RED PLUS', 'RED PLUS'),
              tagline: L('影视标准 · 专业可靠', 'Cinema standard · professional'),
              specs: {
                capacity: '64GB / 128GB / 256GB',
                speedClass: 'V90',
                read: '150 MB/s',
                write: '120 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('V90 达到 SD 卡最高视频等级，可承载 8K 前期素材', 'V90, the highest SD video speed class, handles 8K acquisition footage'),
                L('长时间高强度录制仍保持稳定写入，全程写入稳定', 'Stable writes through long, high-load recording sessions'),
                L('面向专业影视与高负载拍摄场景', 'For professional film and high-load production'),
              ],
              scenarios: [
                L('高规格航拍器', 'High-spec aerial platforms'),
                L('4K 高帧率', '4K high frame rate'),
                L('电影机', 'Cinema cameras'),
                L('8K 前期', '8K acquisition'),
              ],
            },
          ],
        },
      ],
    },
  ],
  disclaimer:
    '以上参数整理自标准存储产品目录，用于前期选型参考；具体供货品牌、型号、容量、库存与交期以实际合作清单、报价及规格书确认为准。',
  sampleCta: '申请标准存储样品与规格资料',
  consultCta: '咨询选型',
}

const EN: StandardStorageCopy = {
  eyebrow: 'STANDARD STORAGE',
  overviewTitle: L('标准存储', 'Standard Storage'),
  overviewSubtitle: L('高性能、可靠的内存与存储解决方案', 'High-Performance, Reliable Memory & Storage Solutions'),
  overviewDesc: L(
    'H-FLASH 标准存储产品线覆盖 SSD、DDR 内存条与 TF / SD 存储卡，面向笔记本、台式机、工业与消费设备的存储升级与扩容，可按容量、接口、速度等级、工作电压与温度范围进行选型。',
    'The H-FLASH standard storage line covers SSDs, DDR memory modules and TF / SD cards for storage upgrades across notebooks, desktops and industrial or consumer devices, selectable by capacity, interface, speed class, voltage and temperature range.',
  ),
  viewDetails: L('查看详情', 'View details'),
  backOverview: L('返回标准存储总览', 'Back to standard storage overview'),
  otherCategories: L('其他标准存储分类', 'Other standard storage lines'),
  breadcrumbHome: L('首页', 'Home'),
  breadcrumbProducts: L('产品中心', 'Products'),
  title: 'Standard storage product matrix',
  desc: 'Browse series specifications, features and use cases by category, then open the dedicated page for full parameters.',
  labels: {
    capacity: 'Capacity',
    interface: 'Interface',
    speedClass: 'Speed class',
    read: 'Read speed',
    write: 'Write speed',
    formFactor: 'Form factor',
    frequency: 'Frequency',
    voltage: 'Voltage',
    temperature: 'Operating temp.',
    dimensions: 'Dimensions',
    weight: 'Weight',
    features: 'Features',
    scenarios: 'Use cases',
  },
  categories: [
    {
      id: 'standard-storage-ssd',
      label: 'SSD',
      title: L('固态硬盘 SSD', 'SSD · Solid State Drives'),
      desc: L(
        '覆盖 2.5-inch SATA、M.2 SATA 与 M.2 PCIe Gen3.0 / Gen4.0 四种规格，采用无机械结构设计，抗震防摔，适合笔记本、台式机、一体机与数据中心等场景的存储升级。',
        'Four form factors — 2.5-inch SATA, M.2 SATA and M.2 PCIe Gen3.0 / Gen4.0 — with no moving parts, shock resistance and storage upgrades for notebooks, desktops, all-in-ones and data centres.',
      ),
      meta: [
        L('规格类型：2.5″ / M.2 2280', 'Form factors: 2.5″ / M.2 2280'),
        L('接口：SATA III / PCIe Gen3.0 · Gen4.0', 'Interface: SATA III / PCIe Gen3.0 · Gen4.0'),
      ],
      groups: [
        {
          title: L('SSD 系列', 'SSD series'),
          series: [
            {
              name: L('2.5-inch SATA SSD', '2.5-inch SATA SSD'),
              tagline: L('经典稳妥 · 升级首选', 'Proven reliability · upgrade-ready'),
              specs: {
                capacity: '128GB / 256GB / 512GB / 1TB',
                interface: 'SATA III (6Gb/s)',
                read: '500–550 MB/s',
                write: '500–600 MB/s',
                voltage: '3.3V ±5%',
                temperature: '0℃ ~ 70℃',
                dimensions: '100 × 70 × 7 mm',
                weight: '50 g',
              },
              features: [
                L('7mm 标准厚度，兼容绝大多数台式机与笔记本', '7 mm standard thickness, compatible with most desktops and notebooks'),
                L('SATA III 6Gb/s 即插即用，替换机械硬盘即可提升开机、软件加载与文件传输速度', 'Plug-and-play SATA III 6Gb/s; replaces an HDD to speed up boot, app loading and file transfers'),
                L('无机械结构，抗震防摔，适合移动与长时间使用环境', 'No moving parts, shock resistant, suited to mobile and long-term use'),
                L('支持掉电保护功能', 'Supports power-loss protection'),
              ],
            },
            {
              name: L('M.2 SATA SSD', 'M.2 SATA SSD'),
              tagline: L('小巧稳固 · 设备存储升级', 'Compact and solid · storage upgrade'),
              specs: {
                capacity: '128GB / 256GB / 512GB / 1TB / 2TB',
                interface: 'M.2 SATA (SATA III)',
                read: '500–550 MB/s',
                write: '400–470 MB/s',
                voltage: '3.3V ±5%',
                temperature: '-25℃ ~ 70℃',
                dimensions: '80 × 22 mm (M.2 2280)',
                weight: '6 g',
              },
              features: [
                L('SATA III 协议，兼容支持 M.2 SATA 接口的主板', 'SATA III protocol for motherboards with an M.2 SATA slot'),
                L('M.2 2280 形态，体积小巧，适合轻薄本与一体机', 'M.2 2280 form factor, compact for thin notebooks and all-in-ones'),
                L('缩短启动、加载与传输时间，兼顾容量、稳定性与功耗控制', 'Faster boot, loading and transfers with balanced capacity, stability and power'),
              ],
            },
            {
              name: L('M.2 PCIe Gen3.0 SSD', 'M.2 PCIe Gen3.0 SSD'),
              tagline: L('高速带宽 · 游戏创作', 'High bandwidth · gaming and creation'),
              specs: {
                capacity: '256GB / 512GB / 1TB',
                interface: 'PCIe 3.0 x4',
                read: '1900–2050 MB/s',
                write: '1200–1600 MB/s',
                voltage: '3.3V ±5%',
                temperature: '-25℃ ~ 70℃',
                dimensions: '80 × 22 mm',
                weight: '6 g',
              },
              features: [
                L('PCIe 3.0 x4 接口，缩短开机与载入时间', 'PCIe 3.0 x4 interface for faster boot and loading'),
                L('内部无机械结构，安静无噪音、防震耐摔', 'No moving parts: quiet, shock resistant and durable'),
                L('广泛兼容主流台式机与笔记本', 'Broad compatibility with mainstream desktops and notebooks'),
              ],
            },
            {
              name: L('M.2 PCIe Gen4.0 SSD', 'M.2 PCIe Gen4.0 SSD'),
              tagline: L('小巧省空间 · 轻薄设备优选', 'Space-saving · for thin devices'),
              specs: {
                capacity: '512GB / 1TB / 2TB',
                interface: 'PCIe 4.0 x4',
                read: '4000–7000 MB/s',
                write: '3000–5000 MB/s',
                voltage: '3.3V ±5%',
                temperature: '-25℃ ~ 70℃',
                dimensions: '80 × 22 mm',
                weight: '6 g',
              },
              features: [
                L('PCIe 4.0 NVMe 协议，带宽与读写速度大幅提升', 'PCIe 4.0 NVMe protocol with significantly higher bandwidth and throughput'),
                L('适合系统盘、大容量文件读写、设计与游戏场景', 'Suited to boot drives, large-file transfers, design and gaming'),
                L('直插主板，体积小、散热结构完善，适配台式机与高性能笔记本', 'Plugs directly into the motherboard; compact with a full heatsink design for desktops and high-performance notebooks'),
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'standard-storage-dram',
      label: 'DDR',
      title: L('DDR 内存条', 'DDR Memory Modules'),
      desc: L(
        '覆盖 DDR3 / DDR4 / DDR5，提供 SO-DIMM（笔记本、迷你主机与一体机）与 U-DIMM（台式机）两种规格，工作温度 -25℃ ~ 70℃。',
        'DDR3 / DDR4 / DDR5 in SO-DIMM (notebooks, mini PCs and all-in-ones) and U-DIMM (desktops) form factors, with a -25℃ ~ 70℃ operating temperature range.',
      ),
      meta: [
        L('DDR3 / DDR4 / DDR5', 'DDR3 / DDR4 / DDR5'),
        L('SO-DIMM & U-DIMM', 'SO-DIMM & U-DIMM'),
        L('-25℃ ~ 70℃', '-25℃ ~ 70℃'),
      ],
      groups: [
        {
          title: L('DDR3 内存', 'DDR3 memory'),
          series: [
            {
              name: L('DDR3 SO-DIMM（笔记本）', 'DDR3 SO-DIMM (notebook)'),
              tagline: L('低电压 · 旧平台扩容', 'Low voltage · legacy platform upgrade'),
              specs: {
                capacity: '4GB / 8GB',
                formFactor: 'SO-DIMM',
                frequency: '1333MHz / 1600MHz',
                voltage: '1.35V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '68 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('对应 DDR3 时代笔记本与小型主机，窄插槽适配', 'Fits DDR3-era notebooks and small-form-factor systems'),
                L('1.35V 工作电压，功耗与发热更低', '1.35V operating voltage for lower power and heat'),
                L('加装内存后可缓解内存不足导致的卡顿', 'Adding memory eases stuttering caused by insufficient RAM'),
              ],
            },
            {
              name: L('DDR3 U-DIMM（台式机）', 'DDR3 U-DIMM (desktop)'),
              tagline: L('台式机标准 · 稳定耐用', 'Desktop standard · stable and durable'),
              specs: {
                capacity: '4GB / 8GB',
                formFactor: 'U-DIMM',
                frequency: '1333MHz / 1600MHz',
                voltage: '1.5V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '133 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('对应 DDR3 台式机主板插槽，插入即识别', 'Matches DDR3 desktop motherboard slots for plug-and-detect use'),
                L('1.5V 标准版，按主板支持选配', '1.5V standard version, selected to match motherboard support'),
                L('严选原厂颗粒，兼容性强、稳定耐用', 'Selected original particles for strong compatibility and durability'),
              ],
            },
          ],
        },
        {
          title: L('DDR4 内存', 'DDR4 memory'),
          series: [
            {
              name: L('DDR4 SO-DIMM（笔记本）', 'DDR4 SO-DIMM (notebook)'),
              tagline: L('主流升级 · 低功耗', 'Mainstream upgrade · low power'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB',
                formFactor: 'SO-DIMM',
                frequency: '2400MHz / 2666MHz / 3200MHz',
                voltage: '1.2V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '68 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('适配绝大多数 DDR4 笔记本、迷你主机与一体机', 'Fits most DDR4 notebooks, mini PCs and all-in-ones'),
                L('1.2V 低电压设计，长时间移动办公更省电、机身更凉', '1.2V low-voltage design for cooler, more efficient mobile work'),
                L('加装或替换即可扩容，是商用轻薄本批量升级的标准件', 'Add or replace to expand capacity; a standard part for fleet notebook upgrades'),
              ],
            },
            {
              name: L('DDR4 U-DIMM（台式机）', 'DDR4 U-DIMM (desktop)'),
              tagline: L('主流装机 · 通用升级', 'Mainstream builds · universal upgrade'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB',
                formFactor: 'U-DIMM',
                frequency: '2400MHz / 2666MHz / 3200MHz',
                voltage: '1.2V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '133 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('覆盖主流 DDR4 主板，装机与升级通用', 'Covers mainstream DDR4 motherboards for new builds and upgrades'),
                L('工作电压降至 1.2V，相比 DDR3 功耗与发热明显下降', '1.2V operating voltage cuts power and heat versus DDR3'),
                L('提升 CPU 与内存之间的数据交换速度，改善系统整体性能', 'Faster CPU-to-memory data exchange improves overall system performance'),
              ],
            },
          ],
        },
        {
          title: L('DDR5 内存', 'DDR5 memory'),
          series: [
            {
              name: L('DDR5 SO-DIMM（笔记本）', 'DDR5 SO-DIMM (notebook)'),
              tagline: L('新一代平台 · 更低电压', 'New-generation platform · lower voltage'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB / 48GB',
                formFactor: 'SO-DIMM',
                frequency: '4800MHz / 5200MHz / 5600MHz / 6000MHz',
                voltage: '1.1V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '68 × 30 mm',
                weight: '8 g',
              },
              features: [
                L('对应 DDR5 笔记本与新一代迷你主机', 'For DDR5 notebooks and new-generation mini PCs'),
                L('1.1V 更低电压，配合 PMIC 让高频率下的能耗控制更精细', '1.1V operation with PMIC for finer energy control at high frequencies'),
                L('颗粒内部自带纠错机制，提升长时间运行的数据可靠性', 'On-die error correction improves reliability during long runs'),
              ],
            },
            {
              name: L('DDR5 U-DIMM（台式机）', 'DDR5 U-DIMM (desktop)'),
              tagline: L('新一代平台标配', 'Standard for new-generation platforms'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB / 48GB',
                formFactor: 'U-DIMM',
                frequency: '4800MHz / 5200MHz / 5600MHz / 6000MHz',
                voltage: '1.1V',
                temperature: '-25℃ ~ 70℃',
                weight: '8 g',
              },
              features: [
                L('仅适配 DDR5 主板，禁止与 DDR4 混插', 'For DDR5 motherboards only; do not mix with DDR4'),
                L('板载电源管理芯片（PMIC），供电调节由内存自身完成，稳定性更可控', 'On-module PMIC handles power delivery itself for more controllable stability'),
                L('单条即双 32-bit 子通道，单条装机也能获得接近双通道的带宽表现', 'Two 32-bit sub-channels per module deliver near dual-channel bandwidth with a single DIMM'),
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'standard-storage-tf-sd',
      label: 'TF / SD',
      title: L('TF / SD 存储卡', 'TF / SD Memory Cards'),
      desc: L(
        '包含 Micro SD（TF）卡与标准 SD 卡，覆盖 C10 到 V90 速度等级，适合手机扩容、行车记录仪、运动相机、无人机、专业影像与监控等场景。',
        'Micro SD (TF) and standard SD cards spanning C10 to V90 speed classes, suited to phone expansion, dash cams, action cameras, drones, professional imaging and surveillance.',
      ),
      meta: [
        L('Micro SD (TF) & SD', 'Micro SD (TF) & SD'),
        L('速度等级：C10 至 V90', 'Speed class: C10 to V90'),
      ],
      groups: [
        {
          title: L('Micro SD Card（TF 卡）', 'Micro SD Card (TF)'),
          desc: L(
            '面向手机扩容、行车记录仪、运动相机、无人机与办公设备等移动存储场景，支持循环写入与长时间稳定运行。',
            'For phone expansion, dash cams, action cameras, drones and office devices, with sustained rewrite and long-term stable operation.',
          ),
          series: [
            {
              name: L('Dazzling Black', 'Dazzling Black'),
              tagline: L('稳定高清 · 性价比优选', 'Reliable HD · value choice'),
              specs: {
                capacity: '8GB / 16GB / 32GB / 64GB / 128GB',
                speedClass: 'Class 10 | U1',
                read: '50 MB/s',
                write: '15 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('Class 10 速度标准，兼顾兼容性与稳定性', 'Class 10 speed class with balanced compatibility and stability'),
                L('支持循环录制，适合 MP3、音响等设备长时间存储', 'Supports loop recording and long-term storage in MP3 players and speakers'),
                L('内置 ECC 纠错机制，降低数据读写出错概率', 'Built-in ECC lowers read/write error rates'),
                L('抗震静音、防潮耐温，即插即用识别迅速', 'Shock resistant and quiet, moisture and temperature tolerant, plug-and-play'),
              ],
              scenarios: [
                L('儿童相机', 'Kids’ cameras'),
                L('手机扩容', 'Phone expansion'),
                L('音响', 'Audio devices'),
                L('电子书', 'E-readers'),
              ],
            },
            {
              name: L('Platinum', 'Platinum'),
              tagline: L('高速起步 · 轻松驾驭 4K', 'Fast start · 4K ready'),
              specs: {
                capacity: '32GB / 64GB / 128GB / 256GB',
                speedClass: 'A1 | U3',
                read: '60 MB/s',
                write: '30 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('U3 等级保底持续写入 30MB/s，保障连续写入稳定', 'U3 class guarantees sustained writes of 30 MB/s'),
                L('支持入门 4K 视频拍摄，高速连拍响应更快', 'Supports entry-level 4K video and faster burst shooting'),
                L('适合运动相机、无人机与行车记录仪等设备', 'Suited to action cameras, drones and dash cams'),
              ],
              scenarios: [
                L('手机平板', 'Phones and tablets'),
                L('行车记录仪', 'Dash cams'),
                L('游戏机', 'Game consoles'),
                L('无人机', 'Drones'),
              ],
            },
            {
              name: L('Black Gold', 'Black Gold'),
              tagline: L('视频级稳定 · 长录制不掉帧', 'Video-grade stability · no dropped frames'),
              specs: {
                capacity: '32GB / 64GB / 128GB / 256GB / 512GB / 1TB',
                speedClass: 'V30 | U3',
                read: '150 MB/s',
                write: '100 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('V30 专为 4K 视频长时间稳定录制优化，连续写入不易掉帧', 'V30 tuned for long 4K recording with steady sustained writes'),
                L('支持运动相机、行车记录仪与监控设备循环录制', 'Supports loop recording in action cameras, dash cams and surveillance devices'),
                L('ECC 纠错与稳定主控配合，降低数据出错风险', 'ECC and a stable controller reduce data error risk'),
              ],
              scenarios: [
                L('车载录像', 'In-car recording'),
                L('4K 视频拍摄', '4K video'),
                L('无人机', 'Drones'),
                L('监控摄像头', 'Surveillance cameras'),
              ],
            },
            {
              name: L('Silver Black', 'Silver Black'),
              tagline: L('专业创作 · 高性能之选', 'Professional creation · high performance'),
              specs: {
                capacity: '64GB / 128GB / 256GB / 512GB',
                speedClass: 'V60 | U3',
                read: '150 MB/s',
                write: '100 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '15 × 11 × 1 mm',
                weight: '2 g',
              },
              features: [
                L('V60 保底持续写入 100MB/s，面向高帧率、高码流影像录制', 'V60 guarantees 100 MB/s sustained writes for high-frame-rate, high-bitrate video'),
                L('支持高帧率视频拍摄，减少写入压力与掉帧风险', 'Handles high-frame-rate capture with lower write pressure and drop risk'),
                L('适合专业相机、航拍与影像创作等较高要求场景', 'For professional cameras, aerial capture and demanding creative work'),
              ],
              scenarios: [
                L('影视素材', 'Film and video footage'),
                L('高帧率视频', 'High-frame-rate video'),
                L('专业相机', 'Professional cameras'),
                L('航拍', 'Aerial photography'),
              ],
            },
          ],
        },
        {
          title: L('SD Card（SD 卡）', 'SD Card'),
          desc: L(
            '支持 UHS 高速总线，带写保护开关，适配单反、微单、摄像机与笔记本读卡槽；具备 V 视频速度等级，长时间录制不掉帧。',
            'UHS high-speed bus support and a write-protect switch for DSLRs, mirrorless cameras, camcorders and laptop card readers; V video speed classes keep long recordings intact.',
          ),
          series: [
            {
              name: L('SILVER PLUS', 'SILVER PLUS'),
              tagline: L('长录工作 · 连续写入能力', 'Long recording · sustained writes'),
              specs: {
                capacity: '4GB / 8GB / 16GB / 32GB / 64GB / 128GB',
                speedClass: 'U3',
                read: '60 MB/s',
                write: '30 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('满足最低持续写入 30MB/s，可稳定进行 4K 录制', 'Meets a 30 MB/s minimum sustained write for stable 4K recording'),
                L('标准 SD 接口，覆盖微单、运动相机、无人机与掌机', 'Standard SD interface for mirrorless cameras, action cameras, drones and handhelds'),
                L('随机读写表现较好，连拍后缓存释放更快', 'Strong random performance with faster buffer clearing after bursts'),
              ],
              scenarios: [
                L('高速传输', 'High-speed transfer'),
                L('运动相机', 'Action cameras'),
                L('无人机', 'Drones'),
                L('游戏机', 'Game consoles'),
              ],
            },
            {
              name: L('BLUE PLUS', 'BLUE PLUS'),
              tagline: L('4K 起步 · 多设备通用', '4K starter · multi-device'),
              specs: {
                capacity: '32GB / 64GB / 128GB / 256GB / 512GB',
                speedClass: 'V30',
                read: '60 MB/s',
                write: '30 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('专为长时间 4K 视频设计，录制不掉帧，功耗与稳定性平衡', 'Designed for long 4K recording without dropped frames, balancing power and stability'),
                L('降低录制中途报错与素材丢失风险', 'Reduces mid-recording errors and footage loss'),
                L('支持微单、运动相机、无人机、掌机等设备', 'Supports mirrorless cameras, action cameras, drones and handhelds'),
              ],
              scenarios: [
                L('车载监控', 'In-car monitoring'),
                L('4K 不掉帧', '4K without frame drops'),
                L('无人机', 'Drones'),
                L('游戏机', 'Game consoles'),
              ],
            },
            {
              name: L('GOLD PLUS', 'GOLD PLUS'),
              tagline: L('高码任务 · 高帧率素材', 'High-bitrate · high-frame-rate footage'),
              specs: {
                capacity: '64GB / 128GB / 256GB / 512GB',
                speedClass: 'V60',
                read: '150 MB/s',
                write: '100 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('V60 对应 UHS-II 总线接口，传输上限远高于 UHS-I', 'V60 with UHS-II bus interface for much higher transfer ceilings than UHS-I'),
                L('连续写入稳定，支撑 4K 高帧率与机内高码流素材', 'Stable sustained writes for 4K high-frame-rate and high-bitrate footage'),
                L('适合专业微单、摄像机与航拍器', 'For professional mirrorless cameras, camcorders and aerial platforms'),
              ],
              scenarios: [
                L('航拍器', 'Aerial platforms'),
                L('4K 高帧率', '4K high frame rate'),
                L('专业微单', 'Professional mirrorless'),
                L('摄像机', 'Camcorders'),
              ],
            },
            {
              name: L('RED PLUS', 'RED PLUS'),
              tagline: L('影视标准 · 专业可靠', 'Cinema standard · professional'),
              specs: {
                capacity: '64GB / 128GB / 256GB',
                speedClass: 'V90',
                read: '150 MB/s',
                write: '120 MB/s',
                voltage: '2.7–3.6V',
                temperature: '-25℃ ~ 70℃',
                dimensions: '32 × 24 × 2 mm',
                weight: '4 g',
              },
              features: [
                L('V90 达到 SD 卡最高视频等级，可承载 8K 前期素材', 'V90, the highest SD video speed class, handles 8K acquisition footage'),
                L('长时间高强度录制仍保持稳定写入，全程写入稳定', 'Stable writes through long, high-load recording sessions'),
                L('面向专业影视与高负载拍摄场景', 'For professional film and high-load production'),
              ],
              scenarios: [
                L('高规格航拍器', 'High-spec aerial platforms'),
                L('4K 高帧率', '4K high frame rate'),
                L('电影机', 'Cinema cameras'),
                L('8K 前期', '8K acquisition'),
              ],
            },
          ],
        },
      ],
    },
  ],
  disclaimer:
    'Specifications above are compiled from the standard storage product catalogue for early selection reference. Supply brand, model, capacity, stock and lead time are subject to the actual cooperation list, quotation and datasheet.',
  sampleCta: 'Request standard-storage samples & datasheets',
  consultCta: 'Talk to an engineer',
}

export function standardStorageCopy(locale: StandardStorageLocale): StandardStorageCopy {
  return locale === 'zh' ? ZH : EN
}

export function localize(value: L, locale: StandardStorageLocale): string {
  return locale === 'zh' ? value.zh : value.en
}
