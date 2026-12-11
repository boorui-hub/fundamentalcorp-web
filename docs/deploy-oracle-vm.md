# 部署到 Oracle Cloud 永久免费实例

> 数据库已在 Neon（新加坡 `aws-ap-southeast-1`），本项目只负责跑应用容器。
> 目标：零月费、不休眠、Caddy 自动签发 HTTPS。

## 0. 已经准备好的东西

| 物料 | 位置 |
|---|---|
| SSH 私钥 / 公钥 | `.runtime/oracle_ed25519`、`.runtime/oracle_ed25519.pub`（不入 Git） |
| 数据库连接串与密钥 | `.runtime/neon.prod.env`（不入 Git） |
| 实例初始化脚本 | `deploy/oracle/cloud-init.yaml` |
| 容器编排 | `deploy/oracle/docker-compose.yml` |
| 反向代理与证书 | `deploy/oracle/Caddyfile` |

部署用公钥（创建实例时直接粘贴）：

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIAG9yjTDLPNSgirNx0fZw3uScEIUoCeYflVGJjbXmZiS ic-deploy-20261210
```

## 1. 注册 Oracle Cloud（唯一需要你本人操作的环节）

需要：一个常用邮箱、一张信用卡（验证时扣 1 美元，随后退回）、一个能接短信的手机号。

1. 打开 https://cloud.oracle.com → Start for free。
2. **Home Region 必须选 Singapore**（`ap-singapore-1`），创建后不能改；选错会导致免费实例抢不到。
3. 完成邮箱与手机验证，绑定信用卡。不要选升级为付费账户。

## 2. 创建实例

控制台 → Compute → Instances → Create instance。

- **Image**：Canonical Ubuntu 22.04（或 24.04），架构选 **aarch64**
- **Shape**：`VM.Standard.A1.Flex`，先给 1 OCPU / 6 GB（A1 总共免费 4 OCPU / 24 GB，可随时改）
- **Boot volume**：默认即可，够用可以调到 100 GB（免费额度内）
- **Add SSH keys** → 选 “Paste public keys” → 粘贴上面那串 `ssh-ed25519 ...`
- **Show advanced options → Management → Cloud-init script** → 粘贴整个 `deploy/oracle/cloud-init.yaml` 内容
- 创建后记下 **Public IP address**

> 若提示 `Out of capacity`（A1 常见）：换可用域（AD-1/2/3）重试；或先用 `VM.Standard.E2.1.Micro`（AMD，1 GB 内存，永久免费 2 台），它几乎随时有货，代价是构建慢一倍（有 swap 兜底）。

## 3. 放通端口

两处都要开，缺一处就不通：

1. 控制台 → VCN → Security Lists → Default Security List → Add Ingress Rules：
   - `0.0.0.0/0` → TCP `80`
   - `0.0.0.0/0` → TCP `443`
2. 实例内部（Oracle 的 Ubuntu 镜像默认 iptables 只放通 22）：

```bash
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
```

## 4. DNS 指向

Cloudflare → `fundamentalcorp.com` → DNS：

- 新增 `A` 记录：`www` → 实例公网 IP，**代理状态设为「仅 DNS」（灰云）**
- 根域 `fundamentalcorp.com` 同样加一条 A 记录（Caddy 会把根域 301 到 www）

灰云是必须的：Caddy 要用 HTTP-01 申请证书，Cloudflare 代理会拦住验证。证书签发成功后再考虑开回橙色云。

## 5. 填环境变量并启动

在本机执行（用我们生成的私钥登录）：

```powershell
ssh -i D:\app\IC\.runtime\oracle_ed25519 ubuntu@<实例公网IP>
```

登录后：

```bash
# 填入三个变量（值来自本机 D:\app\IC\.runtime\neon.prod.env）
sudo tee /opt/ic/.env >/dev/null <<'EOF'
DATABASE_URI=postgresql://...neon.tech/neondb?sslmode=require
PAYLOAD_SECRET=<48 位随机串>
SITE_URL=https://www.fundamentalcorp.com
EOF
sudo chmod 600 /opt/ic/.env

mkdir -p /opt/ic/uploads/media /opt/ic/uploads/videos
cd /opt/ic && sudo docker compose up -d --build
```

首次构建 6–10 分钟（ARM 上装依赖 + next build）。看进度：

```bash
sudo docker compose logs -f app
```

## 6. 验收

```bash
curl -s -o /dev/null -w "home %{http_code}\n"     https://www.fundamentalcorp.com/
curl -s -o /dev/null -w "products %{http_code}\n" https://www.fundamentalcorp.com/products
curl -s -o /dev/null -w "admin %{http_code}\n"    https://www.fundamentalcorp.com/admin/login
curl -s -o /dev/null -w "api %{http_code}\n"      https://www.fundamentalcorp.com/api/products?limit=1
```

四个 200 之后，再手动走一遍：产品页提交询盘 → 后台 `Leads` 出现；浏览几页 → 后台 `VisitorsView` 有记录。

## 7. 部署当前代码（发布包方式）

本机工作区已提交为基线 `53ee32b`（标签 `baseline-2026-12-11`），但 **`public/media/`（54.9 MB，191 个 CMS 图片）在 `.gitignore` 里，不在仓库中**。因此 VM 上直接 `git clone` 会缺图，必须用发布包。

本机打包（排除构建产物、依赖、源文件目录）：

```powershell
cd D:\app\IC
tar --exclude=node_modules --exclude=".next*" --exclude=.open-next --exclude=.wrangler `
    --exclude=.runtime --exclude=.git --exclude=backups --exclude=private --exclude=scratch `
    --exclude=.uploads --exclude=.claude --exclude=docs --exclude=datasheets --exclude=image `
    --exclude="*.log" -czf .runtime\ic-src.tgz .
```

产物约 **119 MB / 918 个条目**，含 `public/media`（193）、`public/images`（44）、`templates`（143）。

推到实例并解包（`deploy/oracle/docker-compose.yml` 的构建上下文是 `./app`，目录名不要改）：

```powershell
$ip = '<实例公网IP>'
scp -i .runtime\oracle_ed25519 .runtime\ic-src.tgz ubuntu@${ip}:/tmp/
ssh -i .runtime\oracle_ed25519 ubuntu@${ip} @'
sudo mkdir -p /opt/ic/app /opt/ic/uploads/media /opt/ic/uploads/videos
sudo rm -rf /opt/ic/app/* && sudo tar -xzf /tmp/ic-src.tgz -C /opt/ic/app
sudo cp /opt/ic/app/deploy/oracle/docker-compose.yml /opt/ic/app/deploy/oracle/Caddyfile /opt/ic/
sudo chown -R ubuntu:ubuntu /opt/ic
# Oracle 的 Ubuntu 镜像默认 iptables 只放通 22，必须自己开 80/443
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT
sudo netfilter-persistent save
'@
```

> 注意：`cloud-init.yaml` 里的 `git clone` 会拿到 GitHub 上的旧代码，可以忽略；上面的解包会覆盖 `/opt/ic/app`。

## 7.1 首次上线的验证顺序（不碰主站）

1. **不配域名先起容器**，用 `http://<IP>:8080` 直连验证（compose 里 app 只 `expose`，需临时加一条 `ports: "8080:8080"`，或先只验 `docker compose logs`）。
2. 记录一份对照基线：首页、`/products`、`/products/catalog`、`/partnership`、`/admin/login`、`/api/products?limit=1` 的状态码与字节数，和线上 Worker 版本逐条比对。
3. 后台登录 → 上传一张测试图 → 确认文件落在 `/opt/ic/uploads/media` 且前台能显示（这是 Workers 上做不到、搬过去最该拿回的能力）。
4. 询盘提交一次 → 后台 `Leads` 出现记录。
5. 以上全过，再把 DNS 指向实例；TTL 提前调到 60 秒。

## 7.2 迁移时一并要做的一处代码改动

`payload.config.ts` 目前按「是否 Cloudflare Worker」和「连接串是否 neon.tech」选择驱动；容器里跑的是 Neon 的 WebSocket 驱动。搬到 VM 后应改成容器内使用原生 `pg` 的 TCP 连接，Payload 的跨表事务才真正成立（这也是搬离 Workers 最主要的收益之一）。这处改动单独提交、单独验证，先确认 `tests/` 里对连接选择有覆盖再动。

## 8. 日常运维

| 动作 | 命令 |
|---|---|
| 看日志 | `sudo docker compose logs -f app` |
| 重启应用 | `sudo docker compose restart app` |
| 更新代码后重建 | `cd /opt/ic && sudo docker compose up -d --build` |
| 磁盘 / 内存 | `df -h`、`free -h` |
| 备份数据 | Neon 控制台 → Branches → Create branch（瞬时快照）；或本机 `scripts/backup-db.ps1` 指向 Neon |

## 9. 已知边界

- **上传媒体**：已挂 `./uploads/media` 卷，容器重建不丢；但这台机器一旦丢失，文件也没了。重要图片建议继续随代码走，或后续接 R2。
- **单点**：一台机器，没有冗余。官网可接受，重启期间约 30 秒不可用。
- **A1 容量**：Oracle 免费 ARM 长期紧张，抢不到就先上 E2.1.Micro（有 swap 也能跑，构建慢）。
