import nextEnv from '@next/env'
nextEnv.loadEnvConfig(process.cwd())
const {getPayload}=await import('payload')
const {default:config}=await import('../payload.config')
const {richText,applicationLabels}=await import('../lib/lead')
const p=await getPayload({config})
for(const [category,slug,tagline,description] of [
 ['eMMC','emmc','成熟接口，简化集成。','将闪存与控制器集成于单一封装，适合围绕成熟平台开展嵌入式存储设计。'],
 ['UFS','ufs','面向高带宽应用的存储选择。','面向对吞吐与响应有更高要求的设备，选型需结合主控支持、工作负载和功耗约束。'],
 ['SPI NAND','spi-nand','精简引脚，灵活部署。','面向资源受限的嵌入式系统，需结合控制器支持、纠错要求与软件管理方案评估。'],
] as const){if(!(await p.count({collection:'products',where:{slug:{equals:slug}}})).totalDocs)await p.create({collection:'products',data:{publicationStatus:'published',name:`${category} 嵌入式存储`,slug,category,tagline,description,interface:category,capacity:'按项目需求确认',temperature:'按产品等级确认',package:'以正式规格书为准',isSample:true}})}
const descriptions:Record<string,string>={automotive:'关注启动响应、温度环境与长期使用条件，按具体车载系统确认存储等级与验证要求。',industrial:'围绕持续运行、断电保护及写入负载，评估适合工业现场的存储配置。',security:'结合连续记录、循环覆盖及边缘分析需求，平衡容量、写入耐久与成本。',medical:'围绕设备数据、系统稳定性与使用周期确认选型，不将通用存储等同于医疗认证。',consumer:'从启动体验、应用加载到功耗与空间，为消费设备寻找适合的存储组合。'}
for(const [slug,title] of Object.entries(applicationLabels)){if(!(await p.count({collection:'applications',where:{slug:{equals:slug}}})).totalDocs)await p.create({collection:'applications',data:{publicationStatus:'published',title,slug,description:descriptions[slug]}})}
for(const [slug,title,summary,content] of [
 ['storage-selection','嵌入式存储选型，从哪些问题开始？','容量只是起点，接口、负载与系统约束共同决定选型。','首先确认主控支持的接口与启动方式，再确定容量与读写负载。工作温度、断电场景和设备寿命也应纳入验证计划。不同容量、固件及产品等级的行为可能不同，应以对应规格书与样品验证结果为准。'],
 ['write-workload','为什么要关注真实写入负载？','把每天写多少、怎样写，纳入可靠性评估。','连续记录、随机更新与系统日志会形成不同的写入模式。评估时应结合每日数据量、写入放大及可用空间，并在实际系统上进行持续测试。单一的峰值速度不能代替对完整工作负载的观察。'],
 ['sample-checklist','样品验证前，准备一份系统清单','从平台适配到异常断电，让验证更有针对性。','记录主控型号、操作系统、接口配置、供电与工作环境。验证覆盖启动、长时间读写、异常断电及数据完整性。记录测试条件和固件版本，以便结果可追溯、问题可复现。'],
] as const){if(!(await p.count({collection:'posts',where:{slug:{equals:slug}}})).totalDocs)await p.create({collection:'posts',data:{publicationStatus:'published',slug,title,summary,content:richText(content),category:'技术洞察',isSample:true,publishedAt:new Date().toISOString()}})}
console.log('示例内容初始化完成；已有内容未覆盖。')
await p.destroy()



