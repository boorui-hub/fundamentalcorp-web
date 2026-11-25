/**
 * 新增四篇技术文章（中英双语），把公开的技术洞察板块从 8 篇补到 12 篇。
 *
 * 边界：正文只引用公开标准（JEDEC / MIPI / ONFI）与通用工程方法，不写任何本公司的
 * 业绩、测试数据、客户名单或认证结论；因此不需要 isSample 标记。
 * 发布时间是脚本执行的真实时刻，不回填过去的日期。
 *
 * 用法：npm run dev 起在 3100 后执行 npx tsx scripts/publish-tech-articles.ts
 */
import nextEnv from '@next/env'

nextEnv.loadEnvConfig(process.cwd())

const ORIGIN = process.env.IC_LOCAL_ORIGIN || 'http://127.0.0.1:3100'
if (!/127\.0\.0\.1:3100|localhost:3100/.test(ORIGIN)) {
  console.error('拒绝执行：本脚本只允许操作本地测试实例 (127.0.0.1:3100)。当前 ORIGIN =', ORIGIN)
  process.exit(1)
}

const email = process.env.LOCAL_TEST_EMAIL
const password = process.env.LOCAL_TEST_PASSWORD
if (!email || !password) {
  console.error('缺少 LOCAL_TEST_EMAIL / LOCAL_TEST_PASSWORD')
  process.exit(1)
}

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
const body = (children: unknown[]) => ({root: {type: 'root', children, direction: null, format: '', indent: 0, version: 1}})

type Post = {slug: string; category: '技术洞察' | '应用笔记'; zh: {title: string; summary: string; blocks: unknown[]}; en: {title: string; summary: string; blocks: unknown[]}}

const POSTS: Post[] = [
  {
    slug: 'power-loss-protection-embedded-storage',
    category: '技术洞察',
    zh: {
      title: '掉电保护拆开看：写缓存、映射表与平台保持电路',
      summary: '同样写着"支持掉电保护"，eMMC 与 UFS 模组实际要做的事完全不同。本文把断电瞬间的三类风险拆开，给出可执行的验证方法与判定标准。',
      blocks: [
        P('嵌入式设备现场故障里，"文件系统在异常断电之后打不开"出现的频率远高于闪存颗粒本身失效。原因是存储链路里有三处状态在断电瞬间并不一致，而它们分属三个不同的责任方：主机侧的文件系统与写缓存、模组内部的逻辑-物理映射表、以及为这两者争取收尾时间的电源路径。把这三层拆开，才能判断一个"支持掉电保护"的说法究竟覆盖了什么。'),
        H('一、第一层：主机侧的写缓存与文件系统'),
        P('操作系统与文件系统默认会攒写。一次 write() 返回成功，数据可能还停在页缓存里；即便已经下发到块层，主控也可能把它放在 DRAM 写缓存中等待合并。三层缓冲叠加的结果是：应用以为自己落盘了，实际上断电会丢掉最近几秒到几分钟的数据。'),
        UL([
          ['同步语义要显式取得', '：关键数据用 fsync()/fdatasync() 或带 O_SYNC 的写，配合块设备的 flush 缓存命令（eMMC 的 FLUSH CACHE、UFS 的 SYNCHRONIZE CACHE），任何一层省略都会让"已保存"变成假象。'],
          ['元数据比数据更脆', '：journal、inode 表与目录项在半写状态下最容易破坏整个卷的可用性，因此 ext4 的 journal、F2FS 的日志式写入与 UBIFS 的原子改块，都是针对这一层的机制。'],
          ['避免"就地改写"', '：NAND 必须先在别处写入新数据、再更新指针，旧副本保留到确认新副本可用之后再回收；就地改写等于自毁原子性。'],
        ]),
        Q('判定方法：把关键写入拆成"下发但未 flush""已 flush 未同步""已同步"三档，各档断电后重启统计可恢复比例。只测最后一档会漏掉绝大多数真实风险。'),
        H('二、第二层：模组的映射表与固件状态'),
        P('闪存主控靠 FTL（Flash Translation Layer）维护逻辑地址到物理页的映射。映射表通常常驻 DRAM 以换取性能，只在合适的时机刷回 NAND。一次编程可以回滚，但如果映射表更新到一半掉电，主控可能既找不到新位置也找不回旧位置，表现为整片区域读不出。'),
        UL([
          ['事务式更新', '：映射表变更需要写成带序号的日志，上电时按序号重放并丢弃不完整尾项；只有"双份完整快照"这一种实现是脆弱的，因为它无法区分哪一份更新。'],
          ['上电自检', '：真正做过掉电设计的模组会在初始化阶段扫描最后若干条日志并修复一致性，代价体现在上电时间上——因此"初始化耗时"本身就是可量化的指标。'],
          ['后台任务的原子边界', '：垃圾回收、磨损均衡与读干扰扫描都在搬运数据，它们同样需要能被打断并可回滚；掉电测试若只覆盖顺序写，就完全测不到这一段。'],
        ]),
        H('三、第三层：电源路径给的收尾时间'),
        P('前两层都要在毫秒级完成一次刷新或提交，而平台掉电从发生到电压跌破工作门限往往只有几毫秒。常见的解决办法有两种：模组内置保持电容，在检测到电源跌落时把 DRAM 内容冲入 NAND；或者由平台侧提供掉电检测与延时供电，把整条链路安全收尾的时间留给固件。'),
        UL([
          ['能量算的是时间，不是容量', '：需要的储能 = 完成最后一次编程与表刷新所需的能量，取决于待刷数据量与编程电流；"模组上有电容"不等于能保住满缓存。'],
          ['检测阈值要早于复位阈值', '：如果掉电检测触发时主控已经欠压复位，电容里再多的能量也用不上。'],
          ['两种方案不能只挑一边', '：主机侧继续攒异步写、却指望模组电容兜底，是现场最常见的组合性失效。'],
        ]),
        H('四、把验证做成可复现的试验'),
        P('把断电时机作为自变量而不是随机数，是这一类验证的核心。至少覆盖四个窗口：编程中、映射表更新中、垃圾回收搬运中、以及主机文件系统提交中。每个窗口重复足够次数，并统计三件事——上电后设备能否被枚举、逻辑地址内容是否与最后确认状态一致、初始化耗时是否仍在系统预算内。'),
        UL([
          ['同时断电与上电两侧', '：只测断电不测恢复，会漏掉固件在异常上电路径上的死循环与超时。'],
          ['温度带上端点', '：低温下编程时间变长，同样的保持电容在高低温两端能覆盖的窗口并不等宽。'],
          ['记录而不是只看通过与否', '：把每轮的失败现象（数据错位、表不一致、初始化超时）归到上面三层之一，才能判断该向主机固件、模组固件还是电源设计提要求。'],
        ]),
        P('读完这四段，"这颗料支持掉电保护"这句话应该被拆成三个可问的问题：映射表是否有可重放的日志与上电自检；保持元件在满缓存下能支撑多久；以及主机侧被要求以什么方式提交数据。三个问题都有明确答案时，掉电保护才是可以设计的性质，而不是datasheet 上的一句形容词。'),
      ],
    },
    en: {
      title: 'Power-Loss Protection Explained: Write Cache, Mapping Table and Hold-Up Circuitry',
      summary: 'Two modules can both claim power-loss protection and differ completely in what that covers. This article splits the risk at the moment of power loss into three layers and gives a reproducible way to test each.',
      blocks: [
        P('In field failures of embedded devices, "the file system will not mount after an unclean power cut" is far more common than NAND array failure. The reason is that three pieces of state are inconsistent at the instant power drops, and each belongs to a different owner: the host file system and its write cache, the logical-to-physical mapping table inside the module, and the power path that buys the first two enough time to finish. Splitting those three makes it possible to judge what a claim of power-loss protection actually covers.'),
        H('1. The host layer: write cache and file system'),
        P('Operating systems batch writes. A successful write() may still be sitting in the page cache; even once it reaches the block layer, the controller may hold it in DRAM waiting for merge. Three layers of buffering stacked together mean the application believes data is durable when a power cut would remove the last few seconds or minutes.'),
        UL([
          ['Durability has to be requested explicitly', ': use fsync()/fdatasync() or O_SYNC writes, together with the cache-flush command of each layer (eMMC FLUSH CACHE, UFS SYNCHRONIZE CACHE). Skipping any layer turns "saved" into an illusion.'],
          ['Metadata is more fragile than data', ': journals, inode tables and directory entries break a whole volume when half-written, which is exactly what ext4 journals, F2FS log-structured writes and UBIFS atomic image changes address.'],
          ['Avoid in-place modification', ': NAND needs write-then-switch-pointer, keeping the old copy until the new one is confirmed. In-place rewrite destroys atomicity by definition.'],
        ]),
        Q('Test: split a critical write into issued-not-flushed, flushed-not-synced and synced, then cut power in each state and measure what survives. Testing only the last state hides most of the real risk.'),
        H('2. The module layer: mapping table and firmware state'),
        P('The controller keeps the FTL mapping table in DRAM for performance and commits it back to NAND at convenient moments. A single program can be rolled back, but a mapping update interrupted by power loss can leave neither the new location nor the old one readable, which looks like a region of the device going dark.'),
        UL([
          ['Transactional updates', ': mapping changes need a numbered log that is replayed at power-up, discarding incomplete tail entries. A "two full snapshots" design is fragile because it cannot tell which snapshot is newer.'],
          ['Power-up self-check', ': modules with real power-loss design scan the last log entries and repair consistency during initialisation, and the cost shows up as start-up time — which makes initialisation duration a measurable property.'],
          ['Background work also needs atomic boundaries', ': garbage collection, wear levelling and read-disturb scans move data and must be interruptible and recoverable. A test that only does sequential writes never reaches this window.'],
        ]),
        H('3. The power path: time to finish'),
        P('The first two layers need milliseconds to commit, while a platform typically has only a few milliseconds between the start of a power failure and the supply dropping below the operating threshold. Two answers exist: hold-up capacitors inside the module that flush DRAM into NAND when a supply drop is detected, or platform-side power-fail detection plus delayed shutdown that gives the whole chain time to close.'),
        UL([
          ['Energy is really about time, not capacitance', ': what is needed is the energy to complete the last program plus a table refresh, which depends on the dirty data volume and program current. A capacitor on the board is not the same as surviving a full cache.'],
          ['Detection must trip before reset', ': if the controller has already browned out and reset, the stored energy cannot be used.'],
          ['The two approaches cannot be split across parties', ': a host that keeps batching asynchronous writes while expecting the module capacitor to absorb the consequences is the most common compound failure in the field.'],
        ]),
        H('4. Turning verification into a repeatable experiment'),
        P('Treat the moment of power loss as the independent variable rather than a random number. Cover at least four windows: during a program, during a mapping-table update, during garbage-collection relocation and during a host file-system commit. Repeat each window enough times and record three things — whether the device enumerates after power-up, whether logical contents match the last acknowledged state, and whether initialisation time stays inside the system budget.'),
        UL([
          ['Test both the cut and the recovery', ': testing only the outage misses hangs and timeouts on the abnormal power-up path.'],
          ['Include temperature extremes', ': programming takes longer in the cold, so the same hold-up components cover a narrower window at one end of the range than the other.'],
          ['Record the symptom, not just pass or fail', ': classifying each failure as data corruption, table inconsistency or start-up timeout tells you whether to raise it with the host firmware, the module firmware or the power design.'],
        ]),
        P('After this, "this part supports power-loss protection" should be rephrased as three answerable questions: does the mapping table have a replayable log and a power-up self-check; how long can the hold-up components sustain a full cache; and what commit discipline does the host side have to follow. With all three answered, power-loss protection becomes a property you can design around instead of an adjective in a datasheet.'),
      ],
    },
  },
  {
    slug: 'how-to-read-embedded-storage-datasheet',
    category: '应用笔记',
    zh: {
      title: '读懂嵌入式存储规格书：容量换算、P/E 周期与 TBW 的三个误区',
      summary: '规格书上最容易读错的不是性能表，而是容量、寿命与温度三组数字。本文给出换算口径、误读的具体后果，以及向供应商提问的正确形式。',
      blocks: [
        P('选型会上常见的场景是：两颗料参数看起来一样，落地之后表现差很多。多数差异并不藏在性能数字里，而在规格书的读法上。容量、耐久、温度这三组数字各有自己的口径，读错任何一组都会把结论带偏。'),
        H('一、容量：标称值不等于可用值'),
        P('厂商标称的 32GB 通常按十进制算，即 32 × 10⁹ 字节；而操作系统按二进制统计时会显示约 29.8 GiB。这中间的差距不是"缩水"，是单位口径。真正需要在意的第二层差距是预留空间（over-provisioning）：主控为了磨损均衡、垃圾回收与坏块替换会占掉一部分物理块，主机看不到的部分取决于固件策略，也直接决定长期写入性能衰减的幅度。'),
        UL([
          ['先换算再比较', '：把两颗料的标称容量同时折成 GiB 与十进制字节，再问"用户可用区"是按什么策略划的。'],
          ['文件系统还要再吃掉一层', '：ext4 默认保留 5% 给 root，F2FS/UBIFS 的开销与页大小相关；规划时按可用区减去这些固定开销来算业务数据量。'],
          ['问清容量是否含系统区', '：有些模组的容量是裸 NAND 相加，有些是主机可见地址空间，两者的差值可能就是预留空间。'],
        ]),
        H('二、耐久：P/E 周期、TBW 与"日均写入"是三件事'),
        P('P/E cycles（每个块的擦写次数）是器件层性质，通常是 SLC 数千到上万次、MLC 约三千次、TLC 约一千次这个量级；但它不能直接换算成产品寿命，因为实际磨损取决于写放大。TBW（总写入字节数）才是把写放大算进去之后的器件级承诺，而它成立的前提是"整片均衡使用"。'),
        UL([
          ['写放大的来源要分开看', '：文件系统簇大小与 NAND 页/擦除块不对齐、日志类小写入、随机小写在垃圾回收时的搬运成本，三者叠加才得到实际倍数。'],
          ['用日均写入反推', '：寿命估算的正确形式是 TBW ÷ (日均写入 × 365)，得到的年数再和产品的目标生命周期对比，两个数都必须在方案里写明。'],
          ['警惕只写热点的负载', '：如果业务只反复写同一小块区域（例如固定路径的日志、循环缓冲），均衡假设不成立，TBW 会提前用完。'],
        ]),
        Q('提问的正确形式不是"这颗能用几年"，而是"在给定的日均写入量与写入分布下，你们按什么口径给出的寿命值"。'),
        H('三、温度：工作范围、存储范围与降额是三个概念'),
        P('规格书常并列两组温度：工作温度（通电时可正常读写的范围）与存储温度（断电存放时可承受的范围），两者不能互换使用。更关键的是第三件事——高低温两端通常伴随性能与可靠性的降额，例如低温下编程效率下降、高温下数据保持力与读干扰风险上升。只看常温性能表下单，往往在实际安装位置上得不到同样的数字。'),
        UL([
          ['确认安装位置的真实温度', '：控制柜内、车载仪表台后方、户外机箱内的温度与气候平均值差距很大，需要实测而不是引用当地气温。'],
          ['索取端点数据', '：范围写 -40 ~ +85°C 的料，应当问清 -40°C 时的写入性能与 +85°C 时的数据保持力实测值。'],
          ['区分器件等级与产品宣称', '：工业级、车规这类词描述的是筛选与验证流程，不是温度数字本身；需要看具体试验项目与通过标准。'],
        ]),
        H('四、性能表：条件比数字更重要'),
        P('顺序读写带宽通常在最理想条件下测得：满空间、单一队列深度、块状顺序访问、常温。真实业务的随机小 IO、多队列并发、空间接近写满之后的垃圾回收状态，都会把数字拉下来。所以性能表至少要读出三件事：测试用的队列深度与访问模式、测试时的填充率，以及数据保持与温度条件。'),
        UL([
          ['启动时间与读性能同样关键', '：嵌入式设备看重上电到系统可用的时间，它与固件初始化、映射表加载策略有关，未必出现在带宽表里。'],
          ['长期性能要看稳态', '：新盘的性能与写满之后的稳态性能差距可达数倍，方案应引用稳态数字。'],
          ['同一颗料不同固件版本的差异', '：性能与掉电行为都可能变化，比较时要把固件版本当作参数的一部分。'],
        ]),
        P('把这四组数字的口径核对完，规格书就从"参数抄写"变成了"假设清单"：可用容量、日均写入、安装位置温度、真实访问模式。每个假设都写下来并向供应商逐条确认，选型结论才可以被别人复核——这比记住几个峰值带宽有用得多。'),
      ],
    },
    en: {
      title: 'How to Read an Embedded Storage Datasheet: Capacity, P/E Cycles and TBW',
      summary: 'The numbers most often misread are not the performance table but capacity, endurance and temperature. This note gives the conversions, the concrete cost of each misreading and how to phrase the questions.',
      blocks: [
        P('A familiar scene in a selection review: two parts look identical on paper and behave very differently in the field. Most of the gap is not hidden in the performance figures but in how the datasheet is read. Capacity, endurance and temperature each carry their own convention, and misreading any one of them skews the conclusion.'),
        H('1. Capacity: the advertised number is not the usable number'),
        P('A rated 32GB is normally decimal, 32 × 10⁹ bytes, while an operating system reporting binary units shows about 29.8 GiB. That gap is a unit convention, not short-changing. The second gap that matters is over-provisioning: the controller hides part of the physical array for wear levelling, garbage collection and spare-block replacement. How much is hidden depends on firmware policy and directly shapes how much long-term write performance will degrade.'),
        UL([
          ['Convert before comparing', ': express both candidates in GiB and in decimal bytes, then ask how the user-accessible area is partitioned.'],
          ['The file system takes another slice', ': ext4 reserves 5% for root by default, and F2FS/UBIFS overhead depends on page size. Budget business data against the area minus these fixed costs.'],
          ['Clarify whether the system area is included', ': some modules quote raw NAND summed up, others quote the host-visible address space; the difference may be exactly the over-provisioning.'],
        ]),
        H('2. Endurance: P/E cycles, TBW and daily write volume are three different things'),
        P('P/E cycles per block is a device property — roughly thousands to tens of thousands for SLC, around three thousand for MLC and around one thousand for TLC — but it does not convert into product life on its own, because actual wear depends on write amplification. TBW is the component-level commitment with write amplification already folded in, and it only holds if the whole array is worn evenly.'),
        UL([
          ['Separate the sources of write amplification', ': mismatch between file-system cluster size and NAND page/erase-block size, log-style small writes and the relocation cost of random small writes all add up to the real multiplier.'],
          ['Work backwards from daily writes', ': the valid form is TBW ÷ (daily writes × 365), and the resulting years must be compared against the product target lifetime with both numbers written down.'],
          ['Watch hot-spot-only workloads', ': if the application repeatedly writes the same small region — a fixed log path, a circular buffer — the even-wear assumption fails and TBW is consumed early.'],
        ]),
        Q('The right question is not "how many years will this last" but "given this daily write volume and write distribution, on what basis was the endurance figure produced".'),
        H('3. Temperature: operating, storage and derating are three concepts'),
        P('Datasheets list operating temperature (read/write while powered) and storage temperature (survival while powered off) side by side; they are not interchangeable. The third thing to track is derating at both ends: programming gets slower and less efficient in the cold, while data retention and read-disturb risk grow in the heat. Ordering against the room-temperature performance table usually means not getting those figures at the real mounting position.'),
        UL([
          ['Measure the real position', ': inside a control cabinet, behind a dashboard, in an outdoor enclosure — none of these match the regional climate average.'],
          ['Ask for endpoint data', ': for a part rated -40 to +85°C, ask what write performance at -40°C and what retention at +85°C were actually measured.'],
          ['Separate grade words from numbers', ': industrial-grade or automotive-grade describes screening and validation, not a temperature figure; look at which tests were run and to which criteria.'],
        ]),
        H('4. Performance tables: the conditions matter more than the numbers'),
        P('Sequential bandwidth is normally measured under ideal conditions: a full-spaced device, a single queue depth, large sequential access, room temperature. Real workloads with random small IO, concurrent queues and a nearly full device in garbage-collection state produce much lower numbers. Read at least three things out of the table: queue depth and access pattern used, how full the device was, and the temperature and retention conditions.'),
        UL([
          ['Boot time matters as much as read bandwidth', ': embedded designs care about power-on to usable system, which depends on firmware initialisation and mapping-table load strategy and often appears nowhere in the bandwidth table.'],
          ['Judge steady state, not fresh state', ': the gap between an empty device and the same device in steady state can be several-fold; plans should quote the steady-state figure.'],
          ['Firmware version is part of the parameter set', ': both performance and power-loss behaviour can change between versions, so compare like with like.'],
        ]),
        P('Once those four conventions are checked, the datasheet turns from a list of copied numbers into a list of assumptions: usable capacity, daily write volume, mounting temperature, real access pattern. Writing each assumption down and confirming it with the supplier is what makes a selection decision reviewable by someone else — far more useful than memorising peak bandwidth.'),
      ],
    },
  },
  {
    slug: 'data-retention-read-disturb-nand',
    category: '技术洞察',
    zh: {
      title: '数据保持力与读干扰：温度、擦写周期与纠错强度如何互相拉扯',
      summary: 'NAND 存进去的数据并不是"放进去就永远在"。本文解释电荷流失、读干扰与温度之间的关系，以及为什么寿命后期的数据保持力会变差。',
      blocks: [
        P('浮栅型 NAND 用浮栅里残留的电荷量表示状态。写进去之后没有电源维持，这部分电荷会通过隧穿氧化层的缺陷慢慢漏走。也就是说，闪存的"保存"本质上是一个会随时间退化的模拟量，只有当读数仍落在判决门限正确的半侧时才叫数据完好。理解了这一点，数据保持力、读干扰与纠错强度三者的关系才说得通。'),
        H('一、数据保持力：温度是主导变量'),
        P('数据保持（Data Retention）通常用"在某个温度下存放若干年，误码率仍在纠错能力之内"来描述。存放温度越高，电荷越容易越过势垒流失，等效寿命按温度大致呈指数关系缩短——规格书上 25°C 十年与 55°C 一年这类并列数字，说的就是同一件事的不同温度口径。因此：'),
        UL([
          ['产品生命周期要按真实温度累计', '：一台长期高温运行的设备与一台常温存放的备件，二者的数据保持裕量消耗速度不同。'],
          ['写入后的刷新窗口同样重要', '：断电存放与低负载长期通电都属于"静置"，静置时间越长越需要周期性读取与刷新。'],
          ['寿命末期最脆', '：擦写周期用得多之后单元阈值电压分布变宽，可分辨余量下降，同样的电荷流失更容易跨过门限。'],
        ]),
        H('二、读干扰：读操作本身在写坏数据'),
        P('读取一串页时，未被选中但同处一条字线上的其他单元会被施加通过电压。这些单元会经历轻微的重复编程，阈值电压被一点点抬高；读得越多，漂移越明显，这就是读干扰（Read Disturb）。它的特点是：错误集中在被反复读取的那一页，而不是均匀分布。'),
        UL([
          ['主控的应对方式是计数与搬迁', '：为每块维护读计数，超阈值后把整块数据读出、重写到新块，从而把漂移清零。'],
          ['主机能做的配合是访问模式', '：高频轮询同一个小范围（例如固定索引、状态文件）会显著加速读干扰累积；分散访问、加缓存或改为批量读取都是有效缓解。'],
          ['验证要专门造条件', '：不做读干扰专项试验，只跑顺序读写，就不会在量产前暴露这一类失效。'],
        ]),
        H('三、纠错强度不是越高越好'),
        P('ECC 能力决定了可纠正的误码率上限，越强越安心，但它有代价：更多的校验字节挤占用户区、解码延迟增加、控制器算力与功耗上升。SLC/MLC/TLC/QLC 每格位数越多，电压状态越多，可分辨余量越小，需要的纠错强度也就越高——这正是同一代控制器上 QLC 的用户可用容量比例与性能都要重新设计的原因。'),
        UL([
          ['页大小与奇偶区设计相关', '：不同页大小下 ECC 强度与开销的最优解不同，主控与固件通常按介质调优。'],
          ['纠错余量要有告警出口', '：成熟方案会暴露"当前误码率相对纠错门限的位置"这类指标，用于把"还能撑多久"从猜测变成监控。'],
          ['不要把 ECC 当筛选替代品', '：介质本身的分布质量决定上限，纠错只是把可用边界往后推。'],
        ]),
        Q('一句话概括三者的关系：温度决定电荷流失速度，擦写周期决定可分辨余量的宽度，读取行为决定额外漂移，而 ECC 只是吸收这三者之和的缓冲。'),
        H('四、把结论变成设计动作'),
        P('工程上可执行的检查项并不复杂：先确认业务的数据静置时间最长出现在哪个阶段（出厂库存、现场断电待修、季节性的长期停机），再对照规格书给出该温度下的保持力余量；其次审查高频读取的对象，把集中读改为批量或缓存；最后为关键数据建立重读与刷新的周期任务，并保证它在低电量或低温条件下仍能执行。'),
        UL([
          ['重要但不常读的数据值得定期重写', '：把接近保持力边界的数据读出并写回新位置，等价于给电荷"续期"。'],
          ['关键配置走多副本', '：两份独立地址的拷贝加校验，比指望单点永不失效更符合物理现实。'],
          ['把监控指标留到产品里', '：坏块数、纠错计数与温度历史是判断一块存储还能用多久的最小数据集。'],
        ]),
        P('闪存的数据保持力不是一个参数，而是一条随温度、磨损与读取行为移动的曲线。把它当作曲线来设计的团队，很少在量产之后才被"数据莫名丢失"问题找上门。'),
      ],
    },
    en: {
      title: 'Data Retention and Read Disturb: How Temperature, Wear and ECC Pull Against Each Other',
      summary: 'Data written to NAND is not simply "stored forever". This piece explains charge loss, read disturb and why retention margin shrinks late in life, and turns them into design actions.',
      blocks: [
        P('Floating-gate NAND represents state as residual charge on a floating gate. After the write there is no power maintaining that charge; it leaks slowly through defects in the tunnel oxide. Retention is therefore a degrading analogue quantity: data is intact only while the sensed value still falls on the correct side of the decision threshold. With that in mind, the relationship between data retention, read disturb and error correction starts to make sense.'),
        H('1. Data retention: temperature leads'),
        P('Retention is usually described as "stored for N years at some temperature with the raw error rate still inside correction capability". Higher storage temperature makes it easier for charge to overcome the barrier, so equivalent life shortens roughly exponentially with temperature. When a datasheet lists ten years at 25°C next to one year at 55°C, it is the same statement at two temperatures. Consequently:'),
        UL([
          ['Accumulate product lifetime at the real temperature', ': a device running hot continuously and a spare part sitting in a warehouse consume retention margin at different rates.'],
          ['The idle window after a write matters too', ': powered-off storage and long low-activity powered periods are both idle time; the longer it lasts, the more periodic reread and refresh helps.'],
          ['Late life is the weakest', ': as P/E cycles accumulate, threshold voltage distributions widen, sensing margin shrinks and the same charge loss is more likely to cross a threshold.'],
        ]),
        H('2. Read disturb: reading itself writes damage'),
        P('When a page is read, the other cells on the same wordline receive a pass voltage. They undergo slight repeated programming and their threshold voltage creeps upward; the more reads, the further they drift. That is read disturb, and its signature is that errors cluster on the repeatedly read page rather than spreading evenly.'),
        UL([
          ['Controllers respond by counting and relocating', ': a per-block read count triggers a full rewrite of the block to a fresh location once a threshold is exceeded, resetting the drift.'],
          ['The host can cooperate through access patterns', ': tight polling of a small range — a fixed index file, a status file — accelerates accumulation. Spreading accesses, adding a cache, or batching reads all mitigate it.'],
          ['Verification has to create the condition', ': a test plan of sequential reads and writes never exposes this class of failure before mass production.'],
        ]),
        H('3. Stronger ECC is not automatically better'),
        P('ECC capability sets the correctable raw error rate. Higher is reassuring but costs parity bytes that shrink user area, decode latency, and controller compute and power. Each added bit per cell multiplies the voltage states and narrows sensing margin, which is why QLC on the same generation of controller needs user capacity ratio and performance redesigned rather than re-labelled.'),
        UL([
          ['Page size and parity layout go together', ': the optimum balance of strength versus overhead changes with page size, so controllers tune it per media.'],
          ['Correction margin needs an output', ': mature designs expose where the current error rate sits relative to the correction limit, turning "how long is left" from guesswork into a monitored value.'],
          ['ECC is not a substitute for screening', ': the media distribution sets the ceiling; correction only pushes the usable edge outward.'],
        ]),
        Q('One line to keep: temperature sets how fast charge leaves, wear sets how wide the margin is, read behaviour adds extra drift, and ECC is only the buffer absorbing the sum.'),
        H('4. Turning it into design actions'),
        P('The actionable checklist is short. First find where the longest data idle time occurs in the product — factory inventory, an unpowered unit awaiting repair, seasonal shutdown — and compare it with the retention margin the datasheet gives for that temperature. Second audit the frequently read objects and convert concentrated reads into batched or cached ones. Third install a periodic reread-and-refresh task for critical data and make sure it still runs at low battery or low temperature.'),
        UL([
          ['Rarely read but important data deserves periodic rewrite', ': reading and rewriting near the retention boundary is effectively re-charging the cells.'],
          ['Keep critical configuration in multiple copies', ': two copies at independent addresses plus a checksum matches physical reality better than trusting a single never-failing location.'],
          ['Ship the counters in the product', ': bad block count, correction counts and temperature history are the minimum dataset for judging how much life a given module has left.'],
        ]),
        P('Retention is not a parameter but a curve that moves with temperature, wear and read behaviour. Teams that design against the curve rarely get surprised by "data disappeared for no reason" after mass production.'),
      ],
    },
  },
  {
    slug: 'embedded-storage-validation-test-design',
    category: '应用笔记',
    zh: {
      title: '存储验证不是烧机：断电、温循与干扰三类试验怎么设计',
      summary: '很多验证计划只写了高温老化，结果量产后才暴露断电与干扰类问题。本文给出以失效机理为轴的试验设计方法与判定口径。',
      blocks: [
        P('"我们做了 48 小时高温老化，全部通过"——这句话在存储类项目的评审里既常见又不够用。老化只能压缩时间维度上的失效，而闪存系统的真实故障更多来自状态机被打断、温度改变物理特性、以及读写模式造成的偏置累积。有效的验证计划应当按失效机理来设计，而不是按设备能跑多久来设计。'),
        H('一、先列失效机理，再定试验'),
        P('嵌入式存储的现场失效大致落在五类机理里：断电打断写入或表更新；高低温下的编程与读取边界漂移；读干扰与保持力造成的位翻转；写入分布不均带来的局部过早磨损；以及接口侧的时序与训练问题。每类机理都对应一个能主动制造它的试验，也对应一个明确的判定指标。'),
        UL([
          ['断电类', '：判定指标是上电后逻辑内容与最后确认状态一致、设备可枚举、初始化耗时在预算内。'],
          ['温循类', '：判定指标是各温度点的读写性能与误码率仍在规格内，且回到常温后可恢复。'],
          ['干扰与保持类', '：判定指标是规定的读取量与静置时间之后，误码率相对纠错门限的位置。'],
          ['磨损类', '：判定指标是达到目标 TBW 时的稳态性能与剩余纠错余量。'],
          ['接口类', '：判定指标是不同电压域、时钟模式与 PCB 长度下的训练成功率与误码表现。'],
        ]),
        H('二、断电试验要把时机当自变量'),
        P('随机拔电几百次看似严格，其实大部分落点在"空闲"或"顺序写"这两个最安全的窗口。真正脆弱的是映射表更新、垃圾回收搬运和主机文件系统提交这三段。做法是先把负载稳定成可复现的形态（固定的写入速率与分布），再用可控手段在指定阶段切断电源——平台侧的电源控制、或可注入掉电事件的测试夹具——每段重复足够次数并记录现象而不是只记通过与否。'),
        Q('一个可用的经验值：四个关键窗口 × 高低温两端 × 至少三个重复量级，比"随机断电一千次"更能暴露问题，也更容易复现给别人看。'),
        H('三、温循试验关心的是恢复能力'),
        P('高低温试验常见问题不是"跑不过"，而是数据没有分辨力：只在箱内温度稳定时测一轮读写，会漏掉两件事——低温下编程时间变长导致的性能下降，以及高温静置之后回到常温的误码率位置。因此每个温度点都应记录同一组指标（顺序与随机性能、上电时间、纠错计数），并在循环结束后增加一次常温复测，用来判断是否存在不可逆的退化。'),
        UL([
          ['静置与循环要分开设计', '：高温存放测的是保持力，温度循环测的是焊点、材料与固件对温度梯度的容忍。'],
          ['带载与空载不同', '：写入时自热会让芯片实际温度高于环境，空载试验测不到这一层。'],
          ['记录历史而不是结论', '：温度、电压与纠错计数的时间序列在事后排查时比一句"通过"有价值得多。'],
        ]),
        H('四、干扰与保持试验要造出真实访问形态'),
        P('读干扰与数据保持力的失效都依赖"特定的读取量与静置时间"，只有复刻业务的访问形态才测得出来。常用的做法是把业务归纳成三档：集中轮询型（固定文件反复读）、扫描型（大范围顺序读）与混合型（读写交织）。对每一档统计一段时间后的错误分布位置——若集中在少数页，说明是干扰类问题；若均匀分布且随静置增长，说明是保持力类问题。两类问题的解决路径完全不同，前者靠搬迁策略与访问模式，后者靠温度控制与重写周期。'),
        UL([
          ['静置时间可以用温度换', '：在验证预算内，用较高温度缩短等效静置时间是常规做法，但要按规格书给出的温度口径折算。'],
          ['把纠错计数取出来看', '：只看功能是否可用会低估风险，纠错余量的位置才是真正的预警指标。'],
        ]),
        H('五、把判定口径写成可复核的表格'),
        P('验证报告的可用性取决于是否给出条件与数字，而不是结论。一张合格的表至少有：试验项目、负载形态、温度或断电时机、样本量与重复次数、判定指标、实测值、规格门限。缺少任何一列，后续遇到现场问题时都无法判断当初覆盖了什么、漏掉了什么。'),
        P('按失效机理组织验证，还有一个附带好处：当某个项目失败时，讨论对象是"这个机理没被防住"，而不是"这颗料不行"。前者能推导出可执行的整改，后者只会让选型会议回到换料的循环里。'),
      ],
    },
    en: {
      title: 'Storage Validation Is More Than Burn-In: Designing Power-Cut, Thermal and Disturb Tests',
      summary: 'Most plans specify high-temperature ageing and then discover power-loss and disturb failures after launch. This note organises validation around failure mechanisms, with pass criteria for each.',
      blocks: [
        P('"We ran 48 hours of high-temperature ageing and everything passed" is a common — and insufficient — sentence in a storage design review. Ageing only compresses the time axis, while most real faults in a flash system come from an interrupted state machine, from physics shifting with temperature, and from bias accumulating under a specific read/write pattern. An effective plan is organised by failure mechanism, not by how long the equipment can run.'),
        H('1. List the mechanisms, then design the tests'),
        P('Field failures of embedded storage fall into roughly five mechanisms: power loss interrupting a write or a table update; programming and sensing margins drifting with temperature; bit flips from read disturb and retention; localised early wear from an uneven write distribution; and interface timing or training problems. Each maps to a test that manufactures it deliberately, plus an unambiguous pass criterion.'),
        UL([
          ['Power-loss', ': after power-up the device enumerates, logical contents match the last acknowledged state, and initialisation time stays inside the platform budget.'],
          ['Thermal', ': read/write performance and error rate stay inside spec at each temperature point and recover at room temperature.'],
          ['Disturb and retention', ': the raw error rate relative to the correction limit after the defined read volume and idle period.'],
          ['Wear', ': steady-state performance and remaining correction margin at the target TBW.'],
          ['Interface', ': training success and error behaviour across voltage domains, clock modes and board lengths.'],
        ]),
        H('2. Treat the moment of power cut as the independent variable'),
        P('Hundreds of random power pulls look thorough but land mostly in the two safest windows: idle and sequential write. The fragile ones are the mapping-table update, garbage-collection relocation and the host file-system commit. Stabilise the load into a reproducible shape first, then cut power at the chosen phase with a controllable means — platform power control or a fault-injection fixture — repeat each window enough times and record the symptom rather than only pass or fail.'),
        Q('A workable rule of thumb: four critical windows × two temperature ends × at least three repetitions exposes more than "one thousand random power cuts", and is far easier to reproduce for someone else.'),
        H('3. Thermal cycling is about reversibility'),
        P('The usual weakness of thermal testing is not that the device fails but that the data has no resolution: measuring one round of IO only when the chamber has settled hides two things — performance loss because programming takes longer in the cold, and where the error rate sits after a hot idle period once the unit is back at room temperature. Record the same metric set at every point (sequential and random performance, power-up time, correction counts) and add a room-temperature re-measure at the end to detect irreversible degradation.'),
        UL([
          ['Design soak and cycling separately', ': hot storage tests retention; thermal cycling tests solder joints, materials and firmware tolerance of gradients.'],
          ['Load and idle differ', ': self-heating during writes puts the die above ambient, which an idle test never sees.'],
          ['Keep history, not verdicts', ': time series of temperature, supply and correction counts are worth far more during a later investigation than the word "passed".'],
        ]),
        H('4. Disturb tests need the real access shape'),
        P('Read-disturb and retention failures depend on specific read volumes and idle times, so they only appear when the business access pattern is recreated. A practical approach is to reduce the workload to three archetypes: tight polling of a fixed file, wide sequential scanning, and mixed read/write interleaving. After a defined period, look at where the errors sit — concentrated on a few pages suggests disturb; evenly spread and growing with idle time suggests retention. The fixes differ completely: relocation policy and access pattern for the first, temperature control and rewrite cycles for the second.'),
        UL([
          ['Idle time can be traded through temperature', ': accelerating equivalent idle at higher temperature is standard within a validation budget, but convert it using the datasheet convention.'],
          ['Pull the correction counters out', ': looking only at functional availability underestimates risk; where the correction margin sits is the real early warning.'],
        ]),
        H('5. Write the pass criteria as a reviewable table'),
        P('A validation report is only useful if it gives conditions and numbers, not conclusions. A decent row has: test item, workload shape, temperature or power-cut phase, sample size and repetitions, metric, measured value, specification limit. Miss any column and a later field issue cannot be traced back to what was and was not covered.'),
        P('Organising validation by mechanism has a side benefit: when a test fails, the discussion is "this mechanism is not defended", not "this part is bad". The first leads to a concrete fix; the second only sends the review back into the parts-swapping loop.'),
      ],
    },
  },
]

async function main() {
  const login = await fetch(`${ORIGIN}/api/users/login`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email, password}),
  })
  const token = ((await login.json()) as {token?: string}).token
  if (!token) {
    console.error('登录失败', login.status)
    process.exit(1)
  }
  const auth = {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'}
  const publishedAt = new Date().toISOString()

  for (const post of POSTS) {
    const create = await fetch(`${ORIGIN}/api/posts?locale=zh`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({
        title: post.zh.title,
        slug: post.slug,
        category: post.category,
        summary: post.zh.summary,
        content: body(post.zh.blocks),
        publicationStatus: 'published',
        publishedAt,
        isSample: false,
      }),
    })
    const created = await create.json()
    const id = (created.doc ?? created)?.id
    if (!create.ok || !id) {
      console.error(`创建失败 ${post.slug}: ${create.status}`, JSON.stringify(created).slice(0, 500))
      process.exit(1)
    }

    const en = await fetch(`${ORIGIN}/api/posts/${id}?locale=en`, {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({title: post.en.title, summary: post.en.summary, content: body(post.en.blocks)}),
    })
    if (!en.ok) {
      const detail = await en.text()
      console.error(`英文正文写入失败 ${post.slug}: ${en.status}`, detail.slice(0, 500))
      process.exit(1)
    }

    const zhBack = await (await fetch(`${ORIGIN}/api/posts/${id}?locale=zh`, {headers: auth})).json()
    const enBack = await (await fetch(`${ORIGIN}/api/posts/${id}?locale=en`, {headers: auth})).json()
    console.log(`✓ ${post.slug}  ${zhBack.title}  | EN: ${enBack.title?.slice(0, 40)}  status=${zhBack.publicationStatus} isSample=${zhBack.isSample}`)
  }

  console.log(`\n已发布 ${POSTS.length} 篇新文章，发布时间 ${publishedAt}`)
}

main()
