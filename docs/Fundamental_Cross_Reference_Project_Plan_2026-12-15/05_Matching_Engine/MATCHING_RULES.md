# Matching Engine — Specification and Decision Rules

## 1. 核心原则

**确定性规则优先，AI 负责提取和解释，FAE 负责工程结论。** 向量相似度只能辅助查找文档或候选，不得直接决定替代关系。

## 2. 匹配流水线

1. **PN Resolution**：完整料号精确命中；再查有记录的别名；最后才做模糊提示。
2. **Identity Validation**：识别 manufacturer、category、series、suffix、package code；无法确定时要求上传 Datasheet。
3. **Category Gate**：禁止跨不兼容器件类别错误匹配，例如 eMMC 不得因容量相近直接匹配 UFS 或裸 NAND。
4. **Field Normalization**：单位、温度范围、电压范围、速率、封装尺寸、接口版本标准化，同时保留原始值。
5. **Hard-Gate Evaluation**：评估协议/接口、封装与 Ball Map、电源轨、电气时序、主控要求、工作温度及容量/寻址限制。
6. **Candidate Ranking**：只有通过适用硬性门槛的候选才可排序；未知关键值不视作通过。
7. **Evidence Assembly**：每个 Pass / Fail / Unknown 都绑定到来源证据。
8. **FAE Review**：对涉及替代结论的候选进行人工审核；任何项目级验证必须限定条件。

## 3. eMMC 首期关键比较字段

- 完整订购料号与后缀。
- eMMC / JEDEC 版本及支持的模式（例如 HS200 / HS400）。
- NAND 类型及容量。
- 封装代码、尺寸、球数、Ball Map。
- VCC、VCCQ、电源时序及 I/O 电压。
- 工作温度等级。
- Boot partition、RPMB、Enhanced User Area 等功能（按资料适用）。
- 性能数据与测试条件。
- 写入耐久度、数据保持及电源异常保护相关说明（只有来源明确时才比较）。
- 主控支持、驱动、初始化和固件要求。

## 4. 后续类别扩展

### UFS
UFS/JEDEC 版本、Gear、Lane、HS-Gear、容量、封装、球位、电源轨、终端要求、WriteBooster/HPB 等可选特性、温度、主控和固件支持。

### LPDDR / DRAM
代际、数据速率、密度、总线宽度、组织结构、Package / Ball Map、VDD/VDDQ/VDD2、时序参数、刷新行为、温度及主控训练支持。

### eMCP / uMCP / ePOP
分别比较内部 NAND 与 DRAM 组合、封装、球位、接口、容量映射、电源域、时序和平台初始化要求。必须对组合器件整体评估，不能只比较其中 NAND 容量。

### SPI NAND
协议、密度、Page / Block、ECC 能力与要求、坏块管理、状态寄存器、读写时序、电压、封装、温度及主控驱动支持。

### SSD / DRAM Module / Cards
分别建立独立规则：接口/协议、Form Factor、NAND/DRAM、Controller/Firmware、TBW/Endurance、ECC、SPD、Rank、Bus Width、UHS 等。

## 5. 候选分类

- `potential_pin_to_pin_candidate`：封装和球位、电气和接口证据足以进入 PCB 级验证；仍不能自动承诺无需验证即可替换。
- `potential_functional_alternative`：可实现相近系统功能，但可能需要 PCB、BOM、驱动、固件或参数调整。
- `verified_for_specific_project`：明确限定 SoC、PCB、固件、温度和测试范围，且有审核证据。
- `insufficient_data`：关键字段缺失、来源冲突或资料过期。
- `no_verified_match`：当前数据库没有足够证据支持候选。

## 6. 评分策略

MVP 不向客户展示“兼容百分比”或单一匹配分数。内部可用规则排序，但必须满足：
- Hard gate 失败的候选不进入对应类别。
- 关键字段 Unknown 不得计为 Pass。
- FAE 可以看到排序依据和差异。
- 排序模型和规则版本必须记录。
- 只有在积累真实审核数据后，才评估是否增加内部权重评分；任何分值不能替代工程批准。

## 7. 拒绝与安全规则

- 不存在确切原型号记录：请求 Datasheet，不猜 PN。
- 原型号后缀不明：不自动合并不同后缀。
- Ball Map 缺失：不得标为 Pin-to-Pin。
- 电源/温度/接口不满足：排除或降级为需重新设计的功能候选。
- 厂商资料冲突：标记 conflict，提交人工核验。
- 产品 EOL / NRND / 供货未知：在结果中明确显示，不隐瞒。
