# 阿里云服务器 Docker 环境验证

> 验证时间：2026-12-04  
> 主机：8.136.243.195  
> 系统：Alibaba Cloud Linux 3.2104 U13.4（OpenAnolis Edition）  
> 规格：2 vCPU / 1.8 GiB 可用内存 / 40 GiB 系统盘

## 1. 已安装

| 组件 | 版本 |
|---|---|
| Docker Engine | 26.1.3 |
| Docker Compose | v2.27.0 |
| containerd | 1.6.32 |
| 存储驱动 | overlay2 |
| Cgroup | cgroupfs / v1 |

服务状态：

    systemctl is-active docker   # active
    systemctl is-enabled docker  # enabled

## 2. 已验证

    docker run --rm hello-world:latest

输出 Hello from Docker!，说明 Docker 客户端、守护进程、镜像拉取和容器运行都正常。

Docker 信息：

- Server Version: 26.1.3
- Storage Driver: overlay2
- CPUs: 2
- Total Memory: 1.827 GiB
- Registry Mirrors:
  - https://docker.m.daocloud.io/
  - https://docker.1ms.run/

## 3. 镜像源

服务器直连 Docker Hub 会超时，已配置 /etc/docker/daemon.json：

    {
      "registry-mirrors": [
        "https://docker.m.daocloud.io",
        "https://docker.1ms.run"
      ],
      "log-driver": "json-file",
      "log-opts": { "max-size": "10m", "max-file": "3" }
    }

配置后 docker pull hello-world:latest 成功。

## 4. 资源现状

    Mem: 1.8Gi total, 1.1Gi available
    Swap: 2.0Gi
    Disk: 40G total, 27G available

现有服务仍在运行，未停：

- crm.service（CRM Tomcat，8080）
- nginx.service（80）
- mysqld.service（3306）

Docker 启动后资源仍有余量，本次没有停现有服务。

## 5. 端口冲突

现有占用：

| 端口 | 服务 |
|---|---|
| 22 | SSH |
| 80 | nginx |
| 3306 | MySQL |
| 8080 | CRM Tomcat |
| 8005 | Tomcat shutdown（仅本机） |
| 23456 | CRM 其他端口 |

因此项目部署时不能直接使用 docker-compose.yml 当前的 80/8080 映射。

建议宿主机映射：

| 项目服务 | 容器端口 | 建议宿主机端口 |
|---|---|---|
| web | 80 | 8082 |
| server | 8080 | 8081 |
| PostgreSQL | 5432 | 15432 |
| Redis | 6379 | 16379 |
| MinIO API | 9000 | 19000 |
| MinIO Console | 9001 | 19001 |

也可以让 web/server 只走 Docker 内部网络，由现有 nginx 反代，减少暴露端口。

## 6. 已部署服务

部署目录：/opt/kemai

Compose 文件：/opt/kemai/docker-compose.yml

密码不写进 Compose，放在 /opt/kemai/.env（权限 600）：

    KEMAI_DB_PASSWORD=...
    KEMAI_ADMIN_PASSWORD=...
    KEMAI_MINIO_USER=kemai
    KEMAI_MINIO_PASSWORD=...

参考 kemai/deploy/.env.server.example。

容器：

| 容器 | 镜像 | 端口 | 内存限制 |
|---|---|---|---|
| kemai-postgres | postgres:16-alpine | 仅内网 5432 | 320 MB |
| kemai-redis | redis:7.4-alpine | 仅内网 6379 | 128 MB |
| kemai-minio | 本地构建（2025-10-15 安全版） | 127.0.0.1:19000/19001 → 9000/9001 | 160 MB |
| kemai-server | eclipse-temurin:17-jre-jammy | 8081 → 8080 | 384 MB |
| kemai-web | nginx:alpine | 8082 → 80 | 64 MB |

启动：

    cd /opt/kemai
    docker compose up -d

验证：

    curl -s http://127.0.0.1:8081/actuator/health
    curl -s http://127.0.0.1:8082/
    curl -s http://127.0.0.1:8082/api/v1/auth/health

已验证：

- Flyway V1–V16 全部执行成功。
- 演示账号、班级、绑定、5 道题、知识点、地图已创建。
- 管理员登录、账号列表、班级、绑定接口 200。
- 家长登录、孩子列表、周报接口 200。
- 学生登录、今日学习、开始练习、答题、结算 200。
- 管理员归档/恢复学生、重复绑定 409 验证通过。
- 通过公网 `/kemai/` 完成管理员、家长、学生三端真实页面检查，无控制台错误。
- MinIO presign：`/api/v1/files/presign?key=...` 返回 `http://8.136.243.195/kemai-private/...` 签名 URL，访问不存在的对象返回 404 NoSuchKey。
- SSH 已切换为 Key 登录，root 密码已轮换，密码登录关闭。
- 私钥：C:\Users\dqning3\.ssh\kemai_ed25519
- 新 root 密码备份：C:\Users\dqning3\.ssh\kemai_root_password.txt
- sshd 配置备份：/etc/ssh/sshd_config.bak-kemai-*
- 文件：`POST /api/v1/files` 上传并写 files 元数据，`GET /api/v1/files` 列表，`GET /api/v1/files/{id}/url` 签名预览。
- Testcontainers：在带 Docker 的主机或 CI 执行 `kemai/deploy/run-integration-tests.sh`。

## 7. 访问方式

已在现有 nginx（80 端口）增加 `/kemai/` 反向代理，不需要放行额外安全组端口：

    http://8.136.243.195/kemai/

反向代理规则：

    location /kemai/ {
        proxy_pass http://127.0.0.1:8082/;
    }

原有 CRM 仍走 `/`，两者互不影响。

MinIO：

- 使用 2025-10-15 安全版本源码构建。
- 容器镜像为本地 scratch 镜像，不依赖 Docker Hub。
- API：19000 → 9000；Console：19001 → 9001。
- `/api/v1/files/ping` 返回 `storage=minio, status=UP`。

## 8. 当前安全事项

- 服务器上的 admin 初始密码为一次性配置，首次登录后应修改。
- Compose 中密码通过 `/opt/kemai/.env` 注入，文件权限 600。
- 正式环境应改为随机强密码，并切换 SSH Key 登录。

## 9. 结论

Docker 环境已可用，server + PostgreSQL + Redis + MinIO + web 已实际运行，并完成管理员、家长、学生三端 E2E 验证。  
系统入口为 http://8.136.243.195/kemai/ ，原有 CRM 不受影响。
