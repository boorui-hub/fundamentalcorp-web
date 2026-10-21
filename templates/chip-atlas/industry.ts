export const industryContent:Record<string,{en:string;image:string;alt:string;headline:string;needs:[string,string][]}>={
 automotive:{en:'AUTOMOTIVE',image:'/images/industry/automotive.jpg',alt:'汽车仪表和中控场景示意',headline:'从启动瞬间，到每一次出发。',needs:[['启动响应','结合主控平台、系统镜像与启动流程验证读取表现。'],['运行环境','确认工作温度、供电波动和产品等级；适用场景不代表车规认证。'],['数据完整性','评估日志写入、异常断电和数据保存需求。']]},
 industrial:{en:'INDUSTRIAL',image:'/images/industry/laboratory.jpg',alt:'自动化设备场景示意',headline:'让持续运行，有可靠的基础。',needs:[['连续运行','梳理设备运行时长、更新频率与维护周期。'],['异常断电','结合电源条件验证系统恢复与数据一致性。'],['软件适配','确认主控接口、驱动版本及启动方案。']]},
 security:{en:'SECURITY',image:'/images/industry/circuit.jpg',alt:'安防终端内部电路场景示意',headline:'每一段记录，都值得认真保存。',needs:[['写入负载','根据码率、通道数与录像时长估算实际写入量。'],['循环覆盖','确认容量预算、覆盖策略与预期寿命。'],['系统分工','区分系统启动存储与视频记录介质，分别选型。']]},
 medical:{en:'MEDICAL',image:'/images/industry/laboratory.jpg',alt:'实验室自动化分析设备场景示意',headline:'为精密设备，留住重要数据。',needs:[['数据保存','明确设备日志、配置与测量数据的保存要求。'],['系统稳定','验证升级、断电和恢复流程。'],['适配验证','按具体设备开展验证；行业用途不等同于医疗认证。']]},
 consumer:{en:'CONSUMER',image:'/images/industry/circuit.jpg',alt:'消费电子设备电路场景示意',headline:'把更好的体验，放进方寸之间。',needs:[['系统响应','结合应用加载、系统更新与读写负载评估接口。'],['空间与功耗','匹配 PCB 空间、封装与电源预算。'],['平台兼容','确认主机接口版本、驱动支持与量产计划。']]}
}
export type DeviceScenario={slug:string;en:string;title:string;image:string;alt:string;headline:string;description:string;needs:[string,string][]}
export const deviceContent:DeviceScenario[]=[
 {slug:'smart-car',en:'AUTOMOTIVE',title:'智能汽车',image:'/images/industry/smart-car.png',alt:'智能汽车座舱与车联网场景示意',headline:'从启动瞬间，到每一次出发。',description:'面向智能座舱、车联网与车载终端，从系统启动到数据记录，匹配车载场景的可靠性要求。',needs:[['启动响应','结合主控平台、系统镜像与启动流程验证读取表现。'],['运行环境','确认工作温度、供电波动和产品等级；适用场景不代表车规认证。'],['数据完整性','评估日志写入、异常断电和数据保存需求。']]},
 {slug:'xr-ar',en:'XR · AR',title:'AR 与扩展现实',image:'/images/industry/xr-ar.png',alt:'AR 头显与智能眼镜场景示意',headline:'把虚拟，稳稳装进现实。',description:'为 AR/VR 头显与智能眼镜提供低功耗、高带宽的嵌入式存储，支撑实时渲染与交互数据。',needs:[['低功耗','平衡系统待机与高带宽读写时的功耗预算。'],['高速读写','结合应用加载与实时数据流评估接口与容量。'],['体积与封装','匹配紧凑结构与散热约束。']]},
 {slug:'industrial-pc',en:'INDUSTRIAL',title:'工控机',image:'/images/industry/industrial-pc.png',alt:'工业控制与边缘计算设备场景示意',headline:'让持续运行，有可靠的基础。',description:'面向工业控制、边缘计算与产线设备，支撑长期连续运行与异常断电保护。',needs:[['连续运行','梳理设备运行时长、更新频率与维护周期。'],['异常断电','结合电源条件验证系统恢复与数据一致性。'],['软件适配','确认主控接口、驱动版本及启动方案。']]},
 {slug:'tablet',en:'CONSUMER',title:'智能平板',image:'/images/industry/tablet.png',alt:'智能平板终端场景示意',headline:'把更好的体验，放进方寸之间。',description:'面向教育、零售与工业平板，为系统与应用加载提供合适的存储组合。',needs:[['系统响应','结合应用加载、系统更新与读写负载评估接口。'],['空间与功耗','匹配 PCB 空间、封装与电源预算。'],['平台兼容','确认主机接口版本、驱动支持与量产计划。']]},
 {slug:'watch',en:'WEARABLE',title:'智能手表',image:'/images/industry/watch.png',alt:'智能手表与可穿戴设备场景示意',headline:'为每一次心跳，守住数据。',description:'面向可穿戴与健康设备，在体积、功耗与写入耐久之间取得平衡。',needs:[['低功耗','结合待机与持续监测场景评估功耗预算。'],['数据保存','明确健康数据、日志与配置的保存要求。'],['空间与封装','匹配穿戴设备紧凑结构与小尺寸封装。']]},
 {slug:'set-top-box',en:'HOME AV',title:'智能机顶盒',image:'/images/industry/set-top-box.png',alt:'智能机顶盒与家庭影音终端场景示意',headline:'每一帧画面，都不缺席。',description:'支撑 4K 影音与 OTT 服务的存储方案，满足连续读写与循环记录。',needs:[['连续读写','根据码率与片源评估实际读写负载。'],['循环覆盖','确认容量预算、覆盖策略与预期寿命。'],['系统启动','区分系统存储与影音缓存，分别选型。']]},
]
export const seriesContent:Record<string,{en:string;headline:string;description:string}>={
 eMMC:{en:'EMBEDDED MULTIMEDIA CARD',headline:'成熟接口，简化集成。',description:'从系统启动到数据保存，围绕主机兼容、容量与运行环境，找到适合设备的嵌入式存储。'},
 UFS:{en:'UNIVERSAL FLASH STORAGE',headline:'为更快的响应而来。',description:'面向高带宽终端，结合主机接口、读写负载和软件平台，评估高速存储方案。'},
 'SPI NAND':{en:'SERIAL NAND FLASH',headline:'精简连接，灵活部署。',description:'围绕启动方式、驱动适配和成本规划，为空间受限的嵌入式系统选择闪存方案。'}
}
