/* 生成产品独立页面（一次性脚手架脚本）
 * 说明：产品页与 index.html 平铺在站点根目录，
 *       这样用本地文件、静态服务器或预览面板打开时，assets/ 与 data/ 都能正确解析。
 *       若独立站需要 /products/xxx 路径，把生成目录改为 products/ 并把 data-base 改为 "../" 即可。
 */
const fs = require("fs");
const path = require("path");

const root = __dirname;
const OUT_DIR = root;          // 输出目录（平铺根目录）
const BASE = "";               // 页面内相对根路径

// 从数据文件里取 id/name/short
const src = fs.readFileSync(path.join(root, "data/products.js"), "utf8");
const DATA = new Function("window", src + "\nreturn window.FORESEE_DATA;")({});

const tpl = (p) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} | FORESEE</title>
<meta name="description" content="${String(p.short || p.tagline || "").replace(/"/g, "&quot;")}">
<meta name="keywords" content="${[p.name, ...(p.tags || []), "FORESEE", "Longsys"].join(", ")}">
<link rel="stylesheet" href="${BASE}assets/css/style.css">
</head>
<body data-page="product" data-product="${p.id}" data-base="${BASE}">
<div id="app"></div>
<script src="${BASE}data/products.js"></script>
<script src="${BASE}assets/js/brand-logo.js"></script>
<script src="${BASE}assets/js/xlsx.js"></script>
<script src="${BASE}assets/js/render.js"></script>
</body>
</html>
`;

DATA.products.forEach((p) => {
  fs.writeFileSync(path.join(OUT_DIR, p.id + ".html"), tpl(p), "utf8");
  console.log("created " + p.id + ".html");
});
