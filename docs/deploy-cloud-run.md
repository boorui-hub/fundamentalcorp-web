# 部署到 Google Cloud Run（Neon 免费库）

> 目标：把现有 Next.js 15 + Payload 3 + PostgreSQL 原样跑在 Node 容器里，
> 用到真实 Postgres 连接（事务可用），彻底绕开 Cloudflare Workers 上
> `pg over Neon HTTP` 那层兼容垫片。代码零改动。

## 0. 为什么不继续留在 Workers

| 事实 | 影响 |
|---|---|
| 打包 gzip 4.97 MB | 超过 Workers 免费版 3 MB 上限，必须付费 |
| `lib/cf-neon-pg.ts` 用 HTTP 顶替连接池 | 无 session，Payload 的事务（BEGIN/COMMIT）不成立 |
| `Media` / `Videos` / `Documents` 写本地磁盘 | Workers 文件系统只读且不持久，后台上传必失败 |

## 1. 前置准备

- 安装 Google Cloud CLI（`gcloud`），本机没有 Docker 也可以，`--source` 会用 Cloud Build 构建。
- 一个已启用计费账号的 GCP 项目（Cloud Run / Cloud Build 都有永久免费额度，见文末）。
- Neon 数据库连接串（免费版即可，形如 `postgresql://user:pass@ep-xxx.aws.neon.tech/neondb?sslmode=require`）。

```powershell
gcloud auth login
gcloud config set project <你的项目ID>
gcloud services enable run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com
```

## 2. 先把数据库结构建起来

Neon 是新库（或旧库结构不稳）时，先对着它跑迁移，别让容器起来才发现表不存在。

```powershell
# 临时指向 Neon，只做迁移
$env:DATABASE_URI = 'postgresql://...neon.tech/neondb?sslmode=require'
$env:PAYLOAD_SECRET = '<32 位以上随机串>'
$env:NODE_ENV = 'production'
npm run payload -- migrate
npm run payload -- migrate:status
```

跑完把 `$env:DATABASE_URI` 清掉，别留在本地 shell 里。

## 3. 凭据放进 Secret Manager

不要把连接串写进 `--set-env-vars`，命令历史会留在 shell 里。

```powershell
# 首次创建（交互式录入，不落盘）
'postgresql://...neon.tech/neondb?sslmode=require' | gcloud secrets create DATABASE_URI --data-file=-
'<32 位以上随机串>' | gcloud secrets create PAYLOAD_SECRET --data-file=-

# 以后更新
'postgresql://新的...' | gcloud secrets versions add DATABASE_URI --data-file=-
```

给 Cloud Run 的运行身份授予读取权限：

```powershell
$proj = gcloud config get-value project
$num  = gcloud projects describe $proj --format='value(projectNumber)'
gcloud secrets add-iam-policy-binding DATABASE_URI --member="serviceAccount:$num-compute@developer.gserviceaccount.com" --role='roles/secretmanager.secretAccessor'
gcloud secrets add-iam-policy-binding PAYLOAD_SECRET --member="serviceAccount:$num-compute@developer.gserviceaccount.com" --role='roles/secretmanager.secretAccessor'
```

## 4. 部署

`Dockerfile` 已在仓库根目录，构建期的 `PAYLOAD_SECRET` / `DATABASE_URI` 是占位符，
只存在于 builder 阶段，真正的值由下面的 `--set-secrets` 在运行时注入。

```powershell
gcloud run deploy fundamentalcorp `
  --source . `
  --region asia-southeast1 `
  --allow-unauthenticated `
  --port 8080 `
  --memory 1Gi `
  --cpu 1 `
  --min-instances 0 `
  --max-instances 3 `
  --timeout 60 `
  --set-env-vars "NODE_ENV=production,SITE_URL=https://www.fundamentalcorp.com" `
  --set-secrets "DATABASE_URI=DATABASE_URI:latest,PAYLOAD_SECRET=PAYLOAD_SECRET:latest"
```

关键点：

- **不要**设置 `CLOUDFLARE_WORKERS`。设成 `1` 会切回 Neon HTTP 驱动，事务又坏。
- **不要**设置 `LOCAL_TEST_AUTO_LOGIN` / `LOCAL_TEST_EMAIL` / `LOCAL_TEST_PASSWORD`，那是本机免登录开关，线上必须缺席。
- `--min-instances 0` 是零成本的关键，代价是冷启动 2–5 秒。嫌慢可以设 1，但那就不再免费。
- 区域选新加坡（`asia-southeast1`）离越南/东南亚客户近；欧美客户为主就换 `europe-west1` 或 `us-central1`。

## 5. 验收（四个点必须都过）

```powershell
$url = gcloud run services describe fundamentalcorp --region asia-southeast1 --format='value(status.url)'
curl.exe -s -o NUL -w "home %{http_code}`n"     "$url/"
curl.exe -s -o NUL -w "products %{http_code}`n" "$url/products"
curl.exe -s -o NUL -w "admin %{http_code}`n"    "$url/admin/login"
curl.exe -s -o NUL -w "api %{http_code}`n"      "$url/api/products?limit=1"
```

预期 `200 / 200 / 200 / 200`。`/api/products` 若还是 500，说明连接串或迁移没到位，
看 `gcloud run services logs read fundamentalcorp --region asia-southeast1 --limit 50`。

再手动走一遍业务闭环：产品页提交一次询盘 → 后台 `Leads` 里能看到；浏览几页 → 后台 `VisitorsView` 有记录。

## 6. 接域名（切换时注意 Cloudflare）

现在 DNS 在 Cloudflare，`wrangler.jsonc` 里还挂着 `fundamentalcorp.com/*` 和 `www.fundamentalcorp.com/*` 两条 Worker 路由。

1. 先拿 Cloud Run 的 `run.app` 地址验收通过。
2. Cloud Run → 自定义域名 → 添加 `www.fundamentalcorp.com`，按提示做域名验证，拿到 `ghs.googlehosted.com` 目标。
3. Cloudflare DNS：`www` 改成 CNAME 指向 `ghs.googlehosted.com`，**先关掉橙色云（DNS only）**，等证书签发成功再决定是否开回代理。
4. 删除或停用那两条 Worker 路由，避免抢流量。
5. 根域 `fundamentalcorp.com` 用 Cloudflare 的 Redirect Rule 301 到 `www`，或同样映射到 Cloud Run。

## 7. 这套方案的已知边界

- **上传的媒体不持久**：Cloud Run 文件系统是临时的，实例重启后 `public/media` 回到镜像里的状态。当前 34 张图片随代码走没问题；如果后台要频繁上传新图，需要挂 GCS FUSE 或改用 S3/R2 存储适配器，那是另一笔改造。
- **冷启动**：`min-instances=0` 时首次访问 2–5 秒，之后常驻实例复用。B2B 官网可接受。
- **后台是单机语义**：`max-instances=3` 时多实例共享同一个 Neon 库，Payload 本身无状态，没问题；但不要开 Payload 的本地缓存类插件。

## 8. 免费额度与成本

| 服务 | 永久免费额度 | 这个站的实际用量 |
|---|---|---|
| Cloud Run | 每月 200 万请求、18 万 vCPU·秒、36 万 GB·秒、1 GB 出网（北美） | 每天几百请求，远低于上限 |
| Cloud Build | 每天 120 构建分钟 | 每次构建约 3–5 分钟 |
| Secret Manager | 6 个活跃版本免费 | 用 2 个 |
| Neon | 0.5 GB 存储、闲置自动挂起 | 库很小，够用 |

超出按量计费，量级是每月几美元。**注意**：Cloud Run 免费额度按账号计，绑了计费账号但不用不花钱。

## 9. 回滚

```powershell
gcloud run revisions list --service fundamentalcorp --region asia-southeast1
gcloud run services update-traffic fundamentalcorp --region asia-southeast1 --to-revisions <REVISION>=100
```
