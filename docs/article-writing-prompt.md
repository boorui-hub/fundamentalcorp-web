# 技术文章生成与落库

## 先用这段 Prompt 起草

```text
你是一位资深嵌入式存储技术博客作者。围绕以下主题撰写一篇专业文章。

主题：{topic}
目标读者：{audience}（硬件工程师 / 采购与 FAE / 产品经理）
语气：克制、具体，给出技术权衡而不是结论口号

输出格式要求（必须严格遵守）：
1. 先给 YAML Frontmatter：title、summary（60-120 字，会显示在列表页）、category（技术洞察 / 应用笔记 / 公司动态）。
2. 正文用 GFM，必须包含这三个二级章节，顺序不变：
   - `## 架构基础`：对比不同技术路线，说清差别出在哪一层。
   - `## 性能与功耗分析`：用表格呈现对比数据，表格外必须有一段解释数字之间差距的文字。
   - `## 选型建议`：编号列表，每条是一个可执行的判断，不是注意事项的罗列。
3. 表格必须用标准 GFM 语法：`|` 分隔列，第二行是 `|---|---|` 对齐分隔线。
4. 协议名、模式名、特性名用行内代码（`HS400`、`WriteBooster`）。
5. 结尾一句引用，说明数据来源与「以正式规格书为准」。
6. 禁止编造参数。没有出处的数字一律不写。
```

## 数据从哪里来

站内的容量、电压、温度范围、NAND 类型、接口档位都在产品表里，起草前先取一遍：

```bash
bash scratch/dbq.sh "select p.slug, l.name, l.interface, l.capacity, l.voltage, l.temperature, l.nand_flash
from products p join products_locales l on l._parent_id=p.id and l._locale='zh' order by p.id"
```

系列页的标称值（例如 UFS 3.1「持续读取带宽突破 2100MB/s」）在 `products_locales.tagline / description`。
只有 JEDEC / MIPI 标准里的速率（HS400 = 8-bit DDR @200MHz、Gear 4 = 11.6Gbps per lane）可以直接引用，标注为「标准换算」。

## 落库

正文存的是 Lexical JSON，不是 markdown，所以草稿不能直接粘进 `content` 字段：

- 后台编辑：`TableFeature` 已启用，把渲染后的 markdown 复制粘贴进富文本，表格与列表会转成真节点；纯文本粘贴只会留下管道符。
- 批量生成：改 `scratch/rebuild-articles.ts` 里的 `ARTICLES` 数组，节点构造器已经封装好 `para / heading / bullet / numbered / quote / table`，跑 `npx tsx scratch/rebuild-articles.ts`。

两个容易踩的坑：

- 列表的 `tag` 用 `ul` / `ol`，不是上游 Lexical 的 `bullet` / `number`；写错会渲染成 `<bullet>` 这种未知元素。
- 表格首行的单元格要 `headerState: 2`（COLUMN），渲染器输出 `<th class="lexical-table-cell-header-2">`，样式靠这个类上色。

## 排版基准

`templates/dark-tech/styles.css` 末尾的「文章正文排版」一节已按此设定：中文正文 18px / 行高 1.95、栏宽 840px（约 40 字）；英文 17px / 行高 1.85、栏宽 780px；越南语 17px / 行高 1.95、栏宽 800px。表格横向滚动且窄屏 `min-width:520px`。深色模板专属，不要挪到 `industry.css`（那份会被白底的 chip-atlas 复用）。
