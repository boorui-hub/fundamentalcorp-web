# FORESEE 产品站（独立页面 + 数据驱动）

按截图还原的 FORESEE 存储产品站，**7 个产品各自一个独立 HTML 页面**，所有内容来自同一份数据源，可直接与独立站项目对接。

## 目录结构

```
index.html                          产品总览（卡片由数据自动生成）
automotive-ufs.html                 Automotive UFS
emmc.html                           eMMC
automotive-industrial-emmc.html     Automotive / Industrial Wide-temp / Industrial eMMC
subsize-emmc.html                   Subsize eMMC
ufs.html                            UFS
lpddr4x.html                        LPDDR4x
epop.html                           ePOP
assets/css/style.css                全站样式（浅色主题，红色主色 #C8102E）
assets/js/render.js                 渲染引擎：读数据 → 生成 hero / 参数表 / 特性 / 应用 / 平台
assets/js/xlsx.js                   零依赖 XLSX 生成器（用于多选导出 Excel）
data/products.js                    数据源（window.FORESEE_DATA）
data/products.json                  同一份数据的 JSON（给后端 / CMS 导入用）
build-pages.js                      一次性脚手架：按数据批量生成产品页
```

> **为什么产品页平铺在根目录**：预览面板 / 部分静态托管只对「被打开文件所在目录」放行，
> 页面放在 `products/` 子目录时，`../assets`、`../data` 会被拦成 403，页面就是白屏。
> 平铺后所有页面与 `assets/`、`data/` 同级，任何方式打开都能正常加载。
> 若独立站需要 `/products/xxx` 路径，把 `build-pages.js` 里的 `OUT_DIR` 改成 `products/`、
> `BASE` 改成 `"../"`，重跑一次即可（渲染器已用 `data-base` 参数化）。

## 页面结构（与截图一致）

每个产品页均为：产品图（两张固定砖图） → 标题 / 一句话卖点 → 红色分隔线 → Product Advantages → 红色 Consult Now（带询价弹窗）→ 吸顶 Tab 导航（back / Product Parameter / Product Features / Application / Download / Compatible Platforms）→ 对应区块。

## 多选导出 Excel

每个列表（参数表、Compatible Platforms、首页产品卡片）顶部都有一条工具栏：

- `Select all` 一键全选/全清
- `0 / N selected` 实时显示已选数
- `Export to Excel` 仅在有选中时启用，点击即下载 `.xlsx`

导出的是**真正的 Excel 工作簿（.xlsx，多工作表）**，不是 CSV 改名、也不是 TSV 文本。
生成器是 `assets/js/xlsx.js`（零依赖：手写 CRC32 + ZIP STORE + SpreadsheetML），产出包含：

- **页眉**：品牌 LOGO 图片（`xl/media/image1.png`，DrawingML 锚定）+ 居中标题（品牌红加粗 + 下划线）
- **右上角** `Download Dated: 2026. 10. 19`，日期取导出当天
- **页脚**：`For all purchase related inquiries, please contact our regional office or agent.` + `Copyright© FORESEE Storage (Longsys). All Rights Reserved.`
- **表头样式**：加粗白字 + 品牌红底 `#C8102E` + 细边框
- **冻结表头** + **自动筛选（AutoFilter）** + 列宽按内容自适应（中文按双宽计）
- **数字按数值单元格写入**（`No.`、`Spec Rows` 等），文本按 `inlineStr`
- **多工作表**：数据表 + `Product Info`（产品名 / 分类 / 卖点 / 优势 / 应用 / 来源 URL / 导出时间）
- 工作表名自动清洗（`/ \ ? * [ ] :` → `-`，截断 31 字符）

品牌 LOGO 走 `assets/js/brand-logo.js` 内嵌 base64（`window.FORESEE_LOGO`），
避免 `file://` 下 `fetch` 取图失败；换 LOGO 只需替换 `assets/img/logo.png` 后重跑：
```bash
node -e "const fs=require('fs');const b=fs.readFileSync('assets/img/logo.png').toString('base64');fs.writeFileSync('assets/js/brand-logo.js','window.FORESEE_LOGO = \"data:image/png;base64,'+b+'\";\n')"
```
页眉文案在 `render.js` 的 `brandOpts()` 里改（标题 / 联系方式 / 版权 / LOGO 显示尺寸 `logoW/logoH`）。

| 入口 | 文件名 | 工作表 / 列 |
|---|---|---|
| Product Parameter 工具栏 | `FORESEE-{id}-parameters.xlsx` | `{产品名}`：`Product` + `parameters.columns`；`Product Info`：产品档案 |
| Compatible Platforms 工具栏 | `FORESEE-{id}-platforms.xlsx` | `Compatible Platforms`：`Product, No., Platform`；`Product Info`：产品档案 |
| 首页 Product Lines 工具栏 | `FORESEE-product-list.xlsx` | `Products`：`Product, Category, Summary, Tags, Spec Rows, Platforms, Page URL`；`Summary`：统计 |

> 列表内表格支持「点击行快速勾选/取消」（链接与 checkbox 本身除外），已选行加浅红底色。

**下载被拦截时的兜底**：预览面板 / 沙箱 iframe 会静默丢弃脚本触发的 `a.click()` 下载（表现就是“点了没反应”）。
此时会：

1. 先尝试 `window.open(blobUrl)` —— 用户手势内触发，多数环境可放行；
2. 在工具条下方插入提示条，提供三个出口：
   - **Download .xlsx**（红色按钮，用户手动点击，比脚本 click 更容易通过沙箱限制）
   - **Copy as table** —— TSV，直接粘贴进 Excel
   - **Open in new tab ↗** —— 在普通标签页里打开本页，导出即可正常下载

判断依据：`downloadsBlocked()` 读 `window.frameElement` 的 `sandbox` 属性是否缺 `allow-downloads`。
正常浏览器标签页不会出现提示条，文件直接下载。

> **离线批量导出**：`node tools/export-samples.js` 会把 7 个产品的参数表 + 首页产品清单直接生成到 `exports/`，
> 适用于无法在浏览器里下载的场合（服务端生成、邮件发送、或直接双击打开）。

## 数据契约

`data/products.js` 暴露 `window.FORESEE_DATA`，结构如下：

| 字段 | 类型 | 说明 |
|---|---|---|
| `brand` | object | 站名、slogan、版权 |
| `nav` | array | 顶部导航 |
| `products[].id` | string | **路由 key**，同时决定文件名 `{id}.html` |
| `products[].name` | string | 页面 H1 |
| `products[].short` | string | 首页卡片摘要 |
| `products[].category` / `categoryLabel` | string | 分组 key / 展示名 |
| `products[].tags` | string[] | 标题下的标签 chip |
| `products[].banner` | string | 页面顶部通栏 banner 图路径（可选） |
| `products[].hero` | `{brand, lines[]}` | 左侧深色产品图上的品牌与型号文字 |
| `products[].tagline` | string | 一句话卖点 |
| `products[].advantages` | string[] | Product Advantages 段落 |
| `products[].parameters` | `{columns[], rows[][], pending}` | 参数表；`rows` 为空时显示「数据待补充」占位 |
| `products[].features` | `{n,title,desc,highlight?}[]` | 特性卡，`highlight:true` 为红底强调 |
| `products[].applications` | `{icon,label}[]` | 应用场景，icon 可选 `phone/tablet/watch/band/earphone/tv/ipc/car/box` |
| `products[].platforms` | string[] | 兼容平台（自动编号 01、02…） |
| `products[].downloads` | `{name,meta,url}[]` | 有数据才渲染 Download 页签 |
| `products[].note` | string | 表格下方小字注释 |

### 接入方式

**方式 A：保留静态文件（当前默认）**
```html
<script src="/data/products.js"></script>
```
页面 `body` 上标注 `data-page="product" data-product="ufs" data-base="../"`，渲染器据此取数据。

**方式 B：换成后端接口**
只需在渲染前把接口数据赋给 `window.FORESEE_DATA`（结构与 `products.json` 完全一致），`render.js` 无需改动：
```html
<script>
  fetch('/api/products').then(r => r.json()).then(d => {
    window.FORESEE_DATA = d;
    const s = document.createElement('script');
    s.src = '/assets/js/render.js';
    document.body.appendChild(s);
  });
</script>
```
> 注意：直接 `fetch` 本地 JSON 时浏览器有 CORS 限制，需通过 http 服务访问（`python -m http.server` 即可），双击打开 html 请用方式 A。

**询价表单**：`assets/js/render.js` 中 `form[data-endpoint]`，填上你的接口地址（如 `/api/inquiry`）后即会 POST `{product, productName, name, email, company, message, source}`；留空则只在控制台打印。

## 数据来源说明

- 5 个产品（Automotive/Industrial eMMC、Subsize eMMC、UFS、LPDDR4x、ePOP）的参数表逐行来自用户提供的产品页截图。
- **Automotive UFS、eMMC** 的截图未包含参数表，这两页的数据取自 FORESEE/Longsys 官方产品页
  （`longsys.com/products/embedded-storage/embedded-storage/automotive-ufs.html` 与 `.../emmc.html`，2026-10-19 抓取）。
  如需以贵司内部规格为准，直接改 `data/products.js` 对应 `parameters.rows` 即可。
- **Compatible Platforms 数据来源**：
  - Automotive / Industrial eMMC：官方页文本可提取，7 家（Intel、Allwinner、MediaTek、Amlogic、Ambarella、Rockchip、Marvell）；
  - eMMC：官方页该区块只有图片，暂按站内消费级 UFS 页的口径填（MediaTek、Qualcomm、UNISOC、Allwinner、Rockchip）；
  - Automotive UFS：官方页**没有**该模块，暂按主流智能座舱 SoC 填 3 家（Qualcomm、MediaTek、NVIDIA）——**待业务确认**。
  - 其余 4 个产品沿用原截图数据。

## 需要补齐的数据

- **Automotive UFS**、**eMMC** 两个产品截图未包含参数表，页面已做占位提示；拿到规格后在 `parameters.rows` 补行即可（列顺序见 `parameters.columns`）。
- 所有产品的 `downloads` 暂为空，填入 datasheet 链接后 Download 页签会自动出现。
- 产品图目前用 CSS/SVG 生成的深色包装示意（品牌字 + 焊球阵列），替换为实拍图时改 `heroBlock()` 里的 `.tile` 结构即可。

## 本地预览

```bash
cd 项目目录
python -m http.server 8080
# 打开 http://localhost:8080
```

## 修改页面

- 改文案 / 参数：只动 `data/products.js`，7 个页面全部同步。
- 改样式：`assets/css/style.css`，主题色在 `:root` 的 `--red`。
- 新增产品：在 `products` 数组追加一项 → 运行 `node build-pages.js` 生成新页面 → 首页自动出现卡片。
