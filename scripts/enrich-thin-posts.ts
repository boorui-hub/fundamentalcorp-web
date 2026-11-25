/**
 * 补齐四篇偏薄的技术文章正文（工业互联网选型 / 样品验证清单 / SPI NAND / 车规宽温）。
 *
 * 只写入本地开发实例，正文只引用公开标准与通用工程方法，不含未经确认的公司数据。
 * 用法：npm run dev 起在 3100 后执行 npx tsx scripts/enrich-thin-posts.ts
 */
import nextEnv from '@next/env'

nextEnv.loadEnvConfig(process.cwd())

const ORIGIN = process.env.IC_LOCAL_ORIGIN || 'http://127.0.0.1:3100'
if (!/127\.0\.0\.1:3100|localhost:3100/.test(ORIGIN)) {
  console.error('拒绝执行：本脚本只允许操作本地测试实例 (127.0.0.1:3100)。当前 ORIGIN =', ORIGIN)
  process.exit(1)
}

const email = process.env.LOCAL_TEST_EMAIL || 'local-test-admin@example.invalid'
const password = process.env.LOCAL_TEST_PASSWORD || ''

const tnode = (text: string, format = 0) => ({mode: 'normal', text, type: 'text', style: '', detail: 0, format, version: 1})
const P = (s: string) => ({
  type: 'paragraph', version: 1, format: '', indent: 0, direction: null, textStyle: '', textFormat: 0, children: [tnode(s)]
})
const H = (s: string) => ({type: 'heading', tag: 'h3', version: 1, format: '', indent: 0, direction: null, children: [tnode(s)]})
const Q = (s: string) => ({type: 'quote', version: 1, format: '', indent: 0, direction: null, children: [tnode(s)]})
/** items: '纯文本' 或 [加粗前缀, 后续正文] */
const UL = (items: (string | [string, string])[]) => ({
  type: 'list', listType: 'bullet', tag: 'ul', start: 1, version: 1, format: '', indent: 0, direction: null, textFormat: 1, textStyle: '',
  children: items.map((it, i) => ({
    type: 'listitem', value: i + 1, version: 1, format: '', indent: 0, direction: null,
    children: Array.isArray(it) ? [tnode(it[0], 1), tnode(it[1])] : [tnode(it)]
  }))
})

const POSTS: Record<string, {zh: unknown[]; en: unknown[]}> = {
  'industrial-iot-storage': {
    zh: [
      P('工业互联网设备的工作条件比消费电子苛刻得多：控制柜里夏天可能超过 60°C，北方冬季户外开箱时低于 -30°C，一台设备从部署到退役常常要运行十年以上。存储选型因此不是比容量和单价，而是回答三个问题：数据在极端温度下能不能活下来，异常断电之后能不能恢复，产品生命周期内能不能持续供货。'),
      H('一、先描述负载，再谈接口'),
      P('同一台边缘网关里，存储承担的其实是三类完全不同的写入。把它们分开看，选型结论会清晰很多。'),
      UL([
        ['系统与容器镜像', '：以读为主，写入集中在 OTA 升级窗口，考验的是启动时间、随机读延迟与升级包原子替换能力。'],
        ['运行日志与采集数据', '：小尺寸顺序追加，写频率高但单次量小，最怕频繁擦除带来的写放大与垃圾回收抖动。'],
        ['配置与关键状态', '：容量以 KB 计，但必须做到掉电不丢，通常需要独立的原子写机制。'],
      ]),
      P('把三类负载的日写入量、并发深度与保留周期写成一张表，再据此确定容量冗余和接口带宽，比先挑型号再补理由可靠得多。容量规划要为系统与日志分别留余量：系统分区建议按当前体积的至少两倍规划，以便承载一次完整的双分区升级；数据分区要按最坏情况下的写入速率乘以保留周期计算，而不是按平均值。'),
      H('二、宽温对介质的影响'),
      P('NAND 闪存靠浮栅中残留的电荷量表示数据，温度变化会同时改变读与写的物理难度。低温下编程效率下降、写入门限变严；高温下电荷流失加快，读干扰与数据保持力的风险上升。设计时至少要确认三件事：芯片标注的工作温度范围与整机安装位置是否一致，高低温两端的读写性能是否仍满足业务，以及高温存储之后的数据保持力是否达标。'),
      P('工业现场常见 -40°C ~ +85°C，车规与户外设备则要按 -40°C ~ +105°C 甚至更高等级评估。两者的差距不只在参数表上，还在于固件是否需要针对温度重新调优读写时序、擦除策略与纠错强度。选型时应当索取高低温两个端点的实测数据，而不是只看常温。'),
      H('三、掉电保护要分三层看'),
      UL([
        ['数据层', '：保证写入原子性，避免出现"半页"数据；关键配置采用双备份或日志式提交。'],
        ['映射层', '：FTL 的逻辑-物理映射表更新必须具备断电回滚能力，上电初始化时校验并恢复一致性。'],
        ['电源层', '：平台侧预留掉电检测与延时供电，或选用自带保持电容、足以完成当前写入与表刷新的模组。'],
      ]),
      P('验证方法是把断电时机拆成擦除中、编程中、映射表更新中、OTA 分区切换中四种，逐一反复执行，并统计上电后的可用性与初始化耗时。只做"随机拔电几百次"通常不够，因为它没有覆盖最脆弱的映射表更新窗口。'),
      H('四、接口选择跟着主控生态走'),
      P('eMMC 5.1 的兼容面最广，绝大多数工控与网关主控原生支持，成本、功耗与成熟度均衡；UFS 提供更高的顺序带宽和更低的排队延迟，适合多路视频缓存或本地模型常驻的设备，但对主控、PCB 布线与固件都提出更高要求；SPI NAND 引脚少、系统简洁，适合以固件和配置为主的中小容量场景，代价是把坏块管理与纠错责任交给主机固件。'),
      P('把主控支持列表、固件成熟度和供应链可得性放在一起判断，比单看接口峰值带宽更接近真实表现。同时要确认主机控制器是否支持所需电压域与时钟模式，接口不匹配往往要靠额外的电平转换或降级运行解决。'),
      H('五、生命周期与供货连续性'),
      P('工业设备的采购周期以年为单位，停产通知（PCN）与最后一次订购窗口（LTB）比初始单价更值得提前关注。设计阶段应确认：是否存在可引脚兼容的替代容量或型号，固件与烧录工具链在多年后是否仍可维护，批次与日期码追溯信息能否随货提供。对于需要长期在线的设备，还应评估批次一致性——同一料号在不同年份的固件版本与颗粒来源变化，可能影响已经调优好的时序参数。'),
      Q('选型建议：把负载表、温度边界、掉电用例与生命周期条款写进同一份验证计划，再决定容量与接口。顺序反了，返工通常发生在量产之后，代价最大。'),
    ],
    en: [
      P('Industrial equipment operates under conditions far harsher than consumer electronics. A control cabinet can exceed 60°C in summer, an outdoor enclosure in northern climates can drop below -30°C at winter dawn, and a single deployed device is often expected to run for ten years or more. Storage selection in this context is therefore not a comparison of capacity and unit price; it has to answer three questions: will the data survive the temperature extremes, will it recover from an unexpected power loss, and can the part still be bought across the life of the product.'),
      H('1. Describe the workload before choosing an interface'),
      P('Inside one edge gateway, the storage device is actually serving three very different kinds of writes. Separating them makes the selection much clearer.'),
      UL([
        ['System image and containers', ': read-dominated, with bursts during an OTA window. Boot time, random-read latency and the ability to atomically swap an image are what matter.'],
        ['Telemetry and logs', ': small sequential appends, frequent but individually tiny. Their enemy is write amplification and the latency spikes of garbage collection.'],
        ['Configuration and critical state', ': kilobytes of data that must never be lost, which usually calls for a dedicated atomic-write mechanism.'],
      ]),
      P('Write daily volume, queue depth and retention period for each of the three into a single table, then derive capacity headroom and interface bandwidth from that table rather than picking a part first and justifying it afterwards. Plan headroom separately: the system partition should be sized for at least twice its current footprint so a full A/B upgrade fits, while the data partition should be sized from the worst-case write rate multiplied by the retention window, never from the average.'),
      H('2. What wide temperature actually does to the medium'),
      P('NAND stores data as charge trapped on a floating gate, and temperature changes the physics of both reading and writing. Programming gets slower and less tolerant at low temperature; at high temperature charge leaks faster, raising read-disturb and data-retention risk. Three confirmations belong in every design review: does the rated operating range match where the hardware is actually installed, do read and write behaviours still meet the application at both temperature extremes, and is data retention after high-temperature storage acceptable.'),
      P('Industrial sites commonly call for -40°C to +85°C; automotive and outdoor installations push toward -40°C to +105°C or beyond. The difference is not just a number on a datasheet - it determines whether firmware has to re-tune write timing, erase strategy and error-correction strength at the extremes. Ask for measured data at both endpoints rather than accepting a room-temperature figure.'),
      H('3. Power-loss protection has three layers'),
      UL([
        ['Data layer', ': writes must be atomic so no half-written page is ever observable; critical configuration uses dual copies or a journaled commit.'],
        ['Mapping layer', ': the FTL logical-to-physical map must be recoverable after a loss, with integrity checked and rolled back at the next power-on.'],
        ['Power layer', ': either the board detects the brown-out and holds the rail long enough for the pending work to finish, or the module carries capacitance sufficient to complete the write and flush its tables.'],
      ]),
      P('Verification means enumerating the fragile moments rather than pulling the plug at random. Test power cuts during an erase, during a page program, during a mapping-table update, and during an OTA partition switch, repeat each many times, and record both the recovery success rate and the time spent initialising on the next boot. Random-only testing tends to miss the mapping-table window, which is exactly where corruption is most expensive.'),
      H('4. Let the host ecosystem decide the interface'),
      P('eMMC 5.1 has the widest controller support and the most mature firmware ecosystem, making it the default for industrial PCs and gateways. UFS offers higher sequential bandwidth and lower queuing latency, which pays off when a device caches multiple video streams or keeps a model resident locally, at the cost of stricter controller, layout and firmware requirements. SPI NAND needs few pins and a simple boot path, which suits firmware and configuration storage in the smaller capacity range, but it hands bad-block management and error correction to host firmware.'),
      P('Judge the interface together with the controller support list, firmware maturity and channel availability; peak bandwidth alone tends to overstate real results. Also confirm the host controller supports the voltage domain and clock mode you intend to run in, because a mismatch is usually resolved by level shifters or by accepting a degraded mode.'),
      H('5. Lifecycle and supply continuity'),
      P('Industrial procurement runs in years, so a Product Change Notification and the Last-Time-Buy window matter more than the initial unit price. During design, confirm whether a pin-compatible alternative capacity or part number exists, whether the firmware and programming tool chain will still be maintainable in a decade, and whether lot and date-code traceability ships with the parts. For long-lived installations, batch consistency deserves attention too: changes in firmware version or die source under the same part number can invalidate timing parameters that were tuned years earlier.'),
      Q('Recommendation: put the workload table, temperature boundaries, power-cut cases and lifecycle terms into one validation plan, then choose capacity and interface. Reversing that order usually means the rework happens after mass production, when it costs the most.'),
    ],
  },

  'sample-checklist': {
    zh: [
      P('记录主控型号、操作系统、接口配置、供电与工作环境。验证覆盖启动、长时间读写、异常断电及数据完整性。记录测试条件和固件版本，以便结果可追溯、问题可复现。'),
      P('一份好清单的价值不在于项目多，而在于每一项都能给出可比较的数字。以下五组内容基本覆盖了一次样品验证从准备到判定的全过程。'),
      H('一、平台与环境基线'),
      UL([
        '主控与 SoC 型号、板级固件版本',
        '操作系统、内核版本与文件系统类型',
        '接口模式与频率（例如 eMMC 的高速模式、UFS 的 Gear 等级与 lane 数）',
        '供电电压与实测纹波、上电时序',
        '测试环境温度点（常温、高温、低温各一组）',
      ]),
      P('把上述信息与后续所有数据记在同一张表里，结果才具备可比性。更换主控、内核版本或供电方案之后，历史数据不能直接对照，这一点在跨批次复测时最容易被忽略。'),
      H('二、性能基线要跑真实负载'),
      P('规格书上的顺序读写峰值很少出现在真实设备上。建议至少覆盖四类测量：从按下电源到系统就绪的启动时间；4KB 随机读写在浅队列与深队列（例如 Q1 与 Q32）两个维度下的表现；长时间连续写入后的稳态吞吐，用来观察垃圾回收介入的时机与抖动；以及日志型小写入的延迟分布，重点看长尾而不是平均值。'),
      P('每一项都应记录测试工具与参数，例如块大小、队列深度、线程数、直写还是缓存写。没有参数说明的性能数字，在复测时几乎无法重现。'),
      H('三、可靠性与寿命'),
      UL([
        ['擦写寿命', '：按目标日写入量与保留年限换算所需 P/E 次数，并确认容量冗余与磨损均衡策略是否留够余量。'],
        ['数据保持力', '：高温存储之后的读错误率与纠错开销变化。'],
        ['温度循环', '：升降温过程中的读写一致性与上电初始化时间。'],
        ['异常断电', '：分时机（擦除中、编程中、映射表更新中）反复执行并统计失败次数。'],
      ]),
      H('四、数据完整性与恢复'),
      P('断电之后要关注的不是"还能不能开机"这么简单，而是恢复的代价。至少确认三件事：上电初始化耗时是否满足系统的启动约束；映射表恢复之后是否所有分区仍可读写；关键配置与备份分区的副本是否完好。建议把恢复过程分成"完全正常""有纠错但有警告""不可恢复"三档统计，只有最后一档为零才算通过。'),
      H('五、判定标准与记录字段'),
      P('样品验证最常见的问题不是没测，而是判据含糊、事后无法复盘。建议为每一项预设通过条件与样本量，并在报告中固定以下字段：测试固件版本、硬件平台、温度点、负载模型、队列深度与块大小、持续时间、失败计数、原始日志与波形文件的存放位置。'),
      Q('清单本身不是目的。它的作用是让两轮测试之间可以比较，让"这块盘在某台机器上表现不好"变成一个能被复现、能被定位的事实，而不是一次经验印象。'),
    ],
    en: [
      P('Record the host controller, operating system, interface configuration, power supply and working environment. Validation should cover boot, sustained reads and writes, abnormal power loss and data integrity, with test conditions and firmware versions logged so results stay traceable and problems reproducible.'),
      P('A good checklist is not valuable because it is long; it is valuable because every line produces a number that can be compared across two runs. The five groups below cover a sample validation from preparation through verdict.'),
      H('1. Platform and environment baseline'),
      UL([
        'Host controller and SoC model, plus board firmware revision',
        'Operating system, kernel version and file system type',
        'Interface mode and frequency (for example the eMMC high-speed mode, or the UFS Gear level and lane count)',
        'Supply voltage, measured ripple and power-on sequencing',
        'Ambient temperature points: one room-temperature set, one hot, one cold',
      ]),
      P('Log these alongside every measurement so results remain comparable. After a change of controller, kernel or power design, historical numbers are no longer directly comparable - a trap that is easy to fall into when re-testing across batches.'),
      H('2. Performance baselines should run the real workload'),
      P('The sequential peak printed on a datasheet rarely shows up in a working device. Cover at least four measurements: time from power-on to a ready system; 4KB random reads and writes at both shallow and deep queue depth (Q1 and Q32 are a useful pair); steady-state throughput after a long sustained write, which reveals when garbage collection intervenes and how much it jitters; and the latency distribution of small log-style writes, where the long tail matters far more than the average.'),
      P('Record the tool and its parameters for each run - block size, queue depth, thread count, direct versus cached writes. A performance number without parameters cannot be reproduced when you re-test.'),
      H('3. Reliability and endurance'),
      UL([
        ['Endurance', ': convert the target daily write volume and retention years into required P/E cycles, then confirm that capacity over-provisioning and the wear-levelling strategy leave enough margin.'],
        ['Data retention', ': read error rate and error-correction overhead after high-temperature storage.'],
        ['Thermal cycling', ': read/write consistency during ramps, plus the time spent initialising on power-up.'],
        ['Power loss', ': interrupt erase, program and mapping-table update separately, many times each, and count failures per case.'],
      ]),
      H('4. Data integrity and recovery'),
      P('After a power cut the question is not simply "does it boot" but what the recovery costs. Confirm three things: does the initialisation time still satisfy the system boot budget; after the mapping table recovers, are all partitions still readable and writable; are the critical configuration and its backup copy intact. Grade each recovery as clean, recovered-with-warnings, or unrecoverable, and treat the last grade as a failure even if the first two dominate.'),
      H('5. Verdict criteria and reporting fields'),
      P('The most common failure in sample validation is not untested items but vague pass criteria that nobody can reconstruct afterwards. Predefine a pass condition and a sample size for every item, and fix these fields in the report: firmware version under test, hardware platform, temperature point, workload model, queue depth and block size, duration, failure counts, and where the raw logs and waveforms are stored.'),
      Q('The checklist is not the point. Its job is to make two rounds of testing comparable, so that "this part behaved badly on that board" becomes a fact that can be reproduced and localised instead of a passing impression.'),
    ],
  },

  'spi-nand-ecc-bad-block': {
    zh: [
      P('SPI NAND 以引脚少、成本低、容量适中的特点，广泛用于网络设备、机顶盒和工业控制。它把坏块管理和 ECC 的责任交给了主控固件，因此可靠性设计必须从选型阶段开始。'),
      H('一、ECC 能力要与工艺匹配'),
      P('制程越先进，原始误码率越高。应确认主控 ECC 引擎支持的纠错位数能够覆盖 NAND 在整个寿命周期内的最差误码水平，并留出足够余量。'),
      P('判断余量时不要只看常温新片的数据。原始误码率会随擦写次数增加、随温度升高和随存储时间延长而上升，寿命末期高温状态下的纠错需求往往数倍于出厂实测。建议同时记录纠错计数的分布，而不只是平均值：偶发的强纠错页面说明介质正在老化，持续上升的趋势比单次超限更值得警惕。'),
      H('二、坏块要按块管理，而不是按页'),
      P('NAND 的坏块标记以块为单位，出厂坏块与使用中新增坏块都要记录。固件应在上电时完成坏块扫描，并在擦除失败时及时标记，避免数据写入不可用块。'),
      H('三、掉电保护与数据完整性'),
      P('写入过程中掉电可能破坏页数据甚至块管理表。建议采用日志式写入或双备份元数据，并在上电初始化时校验元数据一致性，必要时回滚到上一个有效状态。'),
      H('四、页与块结构决定可用容量'),
      P('SPI NAND 的页容量常见 2KB，块由数十个页组成，另有独立的备用区（OOB）存放坏块标记、地址信息与 ECC 校验位。选型要看三个数字：页大小决定一次读写的最小单位，块大小决定擦除的粒性与磨损均衡的最小跨度，备用区大小决定能塞下多强的 ECC。若主控需要较强的外部 ECC，而器件备用区偏小，就只能压缩校验位或者改用备用区更大的型号。'),
      H('五、上电时序与命令模式'),
      P('SPI NAND 上电后需要一段复位时间才能响应命令，固件要按器件手册预留这段时间，不要在初始化里立刻发起读取。四线模式、连续读取、双倍数据速率等增强模式能明显改善读带宽，但要求主控与板级布线支持，也需要在首次访问前正确设置状态位。批量烧录阶段还应确认写保护位与一次性可编程区的操作流程，避免产线反复擦写造成不可逆损耗。'),
      H('六、文件系统与冗余设计'),
      P('NAND 不能像 NOR 那样直接改写，因此通常配一层闪存转换层与日志型文件系统。设计时至少保留足够的空闲块：磨损均衡、坏块替换和垃圾回收都要占用不在文件系统里的空间，剩余容量越少，写放大越大，寿命消耗越快。冷数据与热数据分区分开存放，可以显著减少小文件反复改写带来的擦除次数。'),
      UL([
        '确认寿命末期的最差误码水平仍在主控纠错能力之内',
        '确认备用区容量足以承载所需 ECC 强度与元数据',
        '上电流程包含复位等待与坏块扫描',
        '元数据采用双备份或日志提交，并验证掉电回滚',
        '保留足够空闲块，并区分冷热数据分区',
      ]),
      P('把 ECC、坏块管理和掉电恢复作为一个整体设计，SPI NAND 才能在长生命周期设备中稳定工作。'),
    ],
    en: [
      P('SPI NAND is widely used in networking equipment, set-top boxes, and industrial control thanks to its low pin count, low cost and moderate capacity. It hands bad-block management and error correction to the host firmware, so reliability has to be designed in from the selection stage.'),
      H('1. Match ECC strength to the process node'),
      P('Advanced process nodes have higher raw bit-error rates. Confirm that the controller\'s ECC engine can correct the worst-case error level the NAND will produce across its whole life, with margin to spare.'),
      P('Do not size that margin from a brand-new part measured at room temperature. Raw error rates climb with programme/erase cycles, with temperature and with retention time, so the correction demand at end of life in a hot chassis can be several times the shipped figure. Track the distribution of corrected-bit counts, not just the average: occasional strongly-corrected pages show the medium is ageing, and a rising trend deserves more attention than a single threshold crossing.'),
      H('2. Manage bad blocks by block, not by page'),
      P('NAND bad-block markers apply per block. Both factory bad blocks and blocks that fail in the field must be tracked. Scan at power-up and mark immediately on an erase failure so data is never committed to an unusable block.'),
      H('3. Power-loss protection and data integrity'),
      P('A power loss during a write can corrupt page data or even the block-management table. Use journaled writes or dual metadata copies, verify metadata consistency during initialisation, and roll back to the last valid state when it does not check out.'),
      H('4. Page and block geometry decide usable capacity'),
      P('SPI NAND pages are commonly 2KB, a block groups dozens of pages, and a separate out-of-band area stores bad-block markers, address information and ECC parity. Three numbers matter at selection time: page size sets the smallest read/write unit, block size sets the erase granularity and therefore the minimum span of wear levelling, and the spare area determines how strong the ECC code can be. If the controller needs a powerful external code but the device offers a small spare area, the only options are to shrink the parity or move to a part with more OOB.'),
      H('5. Power-on timing and command modes'),
      P('After power is applied, SPI NAND needs a recovery interval before it will accept commands, so firmware must reserve that time per the datasheet instead of issuing a read immediately during initialisation. Extended modes - quad I/O, continuous read, double data rate - improve read bandwidth substantially but require matching controller support and board layout, plus correct status-register configuration before first access. During mass programming, confirm the write-protect bit and the one-time-programmable flow so the production line does not burn irreversible cycles into the array.'),
      H('6. File system and headroom design'),
      P('NAND cannot be rewritten in place the way NOR can, so it normally sits under a flash translation layer with a log-structured file system. Reserve enough free blocks: wear levelling, bad-block replacement and garbage collection all consume space that is invisible to the file system, and the less free space remains, the higher the write amplification and the faster the endurance is spent. Separating cold and hot data into different partitions sharply reduces the erase traffic caused by small, frequently rewritten files.'),
      UL([
        'Confirm the worst-case end-of-life error rate stays inside the controller\'s correction capability',
        'Confirm the spare area is large enough for the required ECC strength plus metadata',
        'Include reset wait and bad-block scan in the power-up sequence',
        'Use dual or journaled metadata and verify power-loss rollback',
        'Keep sufficient free blocks and separate hot from cold data',
      ]),
      P('Designing ECC, bad-block management, and power-loss recovery as one system is what keeps SPI NAND reliable in long-life equipment.'),
    ],
  },

  'automotive-wide-temperature-validation': {
    zh: [
      P('车规级存储在整车生命周期内要经历极端的温度变化。宽温验证不是简单地把样品放进高低温箱，而是要覆盖温度循环、数据保持力、擦写寿命与上电初始化等完整链路。'),
      H('一、温度等级先对齐整车场景'),
      P('AEC-Q100 将环境温度划分为不同等级。座舱影音、仪表与 ADAS 域控的工况差异很大，选型时应先确认芯片的 Grade 与整车安装位置匹配，再讨论容量和接口。'),
      P('同一款车型里，装在中控台的模组与装在变速箱附近或车顶外露位置的模组，热环境完全不同。安装位置决定的是持续工作温度与峰值温度，而不只是散热片的尺寸。把温度等级与热设计一并冻结，比事后靠风冷补救可靠得多。'),
      H('二、温度循环要覆盖焊点与介质'),
      P('温度循环（TC）验证关注焊点疲劳与封装分层；反复升降温后，还要检查存储介质的误码率变化。建议在低温、常温、高温三个端点分别记录读写表现，并在循环前后对比同一批测试用例的结果，而不是只依赖循环之后的单次测量。'),
      P('循环过程中还要观察上电初始化时间是否变长。纠错开销上升通常早于功能失效，是更有价值的早期信号。'),
      H('三、数据保持力与冷启动'),
      P('高温会加速电荷流失，宽温验证应包含高温存储后的数据保持力测试；同时模拟低温冷启动与异常掉电，确认固件初始化、坏块扫描和 ECC 纠错都能正常完成。'),
      P('保持力测试要区分"断电存放"与"带电高温工作"两种情形：前者考验电荷保留，后者同时考验读写时序与纠错余量。整车在报废或长期停放期间处于前者，日常运行处于后者，两者都要给出边界。'),
      H('四、把筛选做在量产之前'),
      P('批量前通常还要经过寿命与早期失效筛选。高温工作寿命（HTOL）用来估计长期失效率，高温老化（burn-in）用来把早期缺陷筛在出厂之前，必要时用高加速寿命试验（HALT）确认设计裕度。对存储类产品，这些试验之后要复测纠错计数与坏块增量，而不只是复测能否读写。'),
      H('五、封装与焊接的热约束'),
      P('模组本身的耐温要和整机的装配工艺一起看。湿度敏感等级（MSL）决定拆封后的暴露时限与是否需要烘焙，无铅回流焊的峰值温度与时间曲线决定焊点质量，返修次数则直接影响焊点疲劳。宽温应用中的失效往往来自焊点而不是颗粒，因此温度循环的判读要同时覆盖电气结果与机械结果。'),
      H('六、装车之后的健康监测'),
      P('宽温验证的终点不是通过测试，而是建立可持续的观察方式。建议在固件里保留几类可上报的健康指标：累计纠错位数与其变化趋势、新增坏块数量、擦写次数相对寿命的百分比、上电初始化耗时。把这些指标随诊断日志一起采集，可以在失效之前发现漂移，也能为后续车型的选型提供实测依据。'),
      UL([
        '温度等级与安装位置匹配，并覆盖峰值而非仅均值',
        '在低温、常温、高温三点分别记录读写与初始化时间',
        '保持力测试同时覆盖断电存放与带电高温工作',
        '量产前完成寿命与早期失效筛选，并复测纠错计数',
        '装车后保留可上报的健康指标与趋势数据',
      ]),
      P('把这些测试项前置到样品验证阶段，可以显著降低量产后的现场失效风险。'),
    ],
    en: [
      P('Automotive-grade storage endures extreme temperature swings across the life of a vehicle. Wide-temperature validation is not simply putting samples in a chamber; it has to cover thermal cycling, data retention, endurance and power-on initialisation as one chain.'),
      H('1. Match the temperature grade to the installation'),
      P('AEC-Q100 defines several ambient temperature grades. Cockpit infotainment, instrument clusters and ADAS domain controllers work in very different conditions, so confirm first that the chip\'s grade matches where it is physically mounted, then discuss capacity and interface.'),
      P('Two modules in the same vehicle model can face entirely different thermal environments - one behind the centre stack, another near the transmission or exposed on the roof. The mounting location sets sustained and peak temperature, not merely the size of a heatsink. Freezing the grade together with the thermal design is far more reliable than trying to rescue the product later with added airflow.'),
      H('2. Thermal cycling stresses solder joints and media'),
      P('Thermal cycling (TC) targets solder-joint fatigue and package delamination. After repeated excursions, also check how the media\'s error rate has moved. Record read and write behaviour at the cold, ambient and hot points, and compare against the same test cases run before cycling rather than relying on a single post-cycle measurement.'),
      P('Watch power-on initialisation time during cycling as well. Error-correction overhead rises well before functional failure, which makes it a more valuable early indicator than a pass/fail result.'),
      H('3. Data retention and cold start'),
      P('High temperature accelerates charge loss, so include a retention test after high-temperature storage. Combine it with cold-start and abnormal power-loss scenarios to confirm that firmware initialisation, bad-block scanning and error correction all complete correctly.'),
      P('Separate the two physical situations: unpowered storage tests charge retention, while powered operation at high temperature tests read/write timing and correction margin. A scrapped or long-parked vehicle creates the first case, daily driving the second, and both need boundaries.'),
      H('4. Screen defects before mass production'),
      P('Volume production is normally preceded by life and early-failure screening. High-temperature operating life (HTOL) estimates long-term failure rate, burn-in pushes infant-mortality defects out before shipment, and highly accelerated life testing (HALT) establishes design margin where needed. For storage products, re-measure corrected-bit counts and bad-block growth after these tests, not merely whether the device still reads and writes.'),
      H('5. Package and assembly are thermal constraints too'),
      P('The module\'s own temperature rating must be read together with the assembly process. Moisture sensitivity level (MSL) sets floor-life after the bag is opened and whether baking is required; the lead-free reflow peak temperature and time-above-liquidus profile set joint quality; and the number of rework passes directly drives solder fatigue. In wide-temperature applications the failure is frequently at the joint rather than in the array, so cycle interpretation must cover both the electrical and the mechanical evidence.'),
      H('6. Keep monitoring after the vehicle ships'),
      P('Wide-temperature validation does not end with a pass; it should leave behind a way to keep observing. Health indicators worth reporting from firmware include cumulative corrected bits and their trend, new bad-block count, programme/erase usage against rated endurance, and power-on initialisation time. Collecting these with the diagnostic log lets drift be caught before failure and gives the next programme measured data instead of assumptions.'),
      UL([
        'Grade matches the mounting location and covers peak, not just average, temperature',
        'Read/write behaviour and initialisation time recorded at cold, ambient and hot points',
        'Retention covered both unpowered storage and powered high-temperature operation',
        'Life and early-failure screening completed before volume production, with correction counts re-measured afterwards',
        'Reportable health indicators and trend data retained after the vehicle ships',
      ]),
      P('Moving these checks into the sample-validation stage significantly reduces the risk of field failures after mass production.'),
    ],
  },
}

async function main() {
  const login = await fetch(`${ORIGIN}/api/users/login`, {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({email, password})
  })
  const token = (await login.json()).token as string | undefined
  if (!token) { console.error('登录失败，请确认本地实例已启动且账号可用'); process.exit(1) }
  console.log('已登录本地实例', ORIGIN)

  for (const [slug, bodies] of Object.entries(POSTS)) {
    const search = await fetch(`${ORIGIN}/api/posts?where[slug][equals]=${encodeURIComponent(slug)}&limit=1`, {
      headers: {Authorization: `JWT ${token}`}
    })
    const docs = (await search.json()).docs as {id: number; title: string; isSample?: boolean}[]
    if (!docs?.length) { console.error(`跳过：未找到 ${slug}`); continue }
    const id = docs[0].id

    for (const [locale, blocks] of Object.entries(bodies)) {
      const content = {root: {type: 'root', children: blocks, direction: null, format: '', indent: 0, version: 1}}
      const res = await fetch(`${ORIGIN}/api/posts/${id}?locale=${locale}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json', Authorization: `JWT ${token}`},
        body: JSON.stringify({content, isSample: false})
      })
      const data = await res.json()
      if (!res.ok) { console.error(`✗ ${slug} ${locale}:`, res.status, JSON.stringify(data).slice(0, 200)); continue }
      console.log(`✓ ${slug} [${locale}] blocks=${blocks.length} id=${id} isSample→false`)
    }
  }
}

main().catch(e => { console.error(e); process.exit(1) })
