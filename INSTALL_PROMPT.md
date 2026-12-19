# 给 AI 的安装提示词

请帮我在这台 Windows x64 电脑的 DSH 里安装开源插件 **DSH Video Studio（视频工坊）v1.3.0**。我给你的是压缩包 `HappyWan-DSH-Video-Studio-v1.3.0-Windows-x64.zip`。**这次只做本地安装和只读检查，不要生成视频，不要调用任何付费视频或模型测试接口，也不要派子任务。**

1. 确认压缩包存在、可以正常解压。解压到稳定、可写、不会随下载目录清理的位置：
   ```powershell
   $dest = Join-Path $env:USERPROFILE 'Documents\DSH-Plugins'
   New-Item -ItemType Directory -Force $dest | Out-Null
   Expand-Archive -LiteralPath '<压缩包的完整路径>' -DestinationPath $dest
   ```
   解压后应得到 `<dest>\happywan-video\plugin\package.json`，包名 `@local/dsh-happywan-video`，版本 `1.3.0`。如果目录已存在，先告诉我，不要盲目覆盖我的数据。
2. 记录下来源目录为插件长期目录，不要安装后删除它。插件会在 `<dest>\happywan-video\` 下创建 `jobs/`、`outputs/`、`inputs/` 保存任务和成片。
3. 用你的 `plugin_manager` 工具查看已安装列表，再安装并启用本地插件路径 `<dest>\happywan-video\plugin`。如果当前 DSH 不支持本地 bundle 或需要权限，请直接告诉我原因，不要下载来源不明的替代插件。本项目在 Windows x64、DSH `0.3.0-rc.1` 上测试。
4. 保持插件启用。需要刷新或重开窗口时告诉我。成功后 DSH 左侧栏应出现「视频生成」，包含「文 / 图生成」「视频续写」「视频编辑」三个模式。
5. 压缩包不包含任何 API Key。检查我自己的 `HAPPYWAN_API_KEY` 是否已配置；如果没有，只告诉我怎样在 DSH 凭据或 `~/.dsh/.credentials.yaml` 的 `refs` 下安全填写自己的 Key，不要索要或回显 Key，不要复用或修改 `MAYI_API_KEY`、`QIANWEN_API_KEY` 等其他凭据。没有 Key 时插件显示“未配置密钥”是正常的。
6. 压缩包已带 Windows x64 的 `plugin/bin/win32-x64/ffmpeg.exe` 和 `ffprobe.exe`，不需要另装 ffmpeg；只做本地只读检查确认插件被识别、版本正确、工具存在即可。
7. **可选的新平台 Key 也由我稍后亲自交给你配置**：只有我明确提供时，才帮我写入本机 `~/.dsh/.credentials.yaml` 的 `refs.ARK_API_KEY`（火山方舟 Seedance）或 `refs.DASHSCOPE_API_KEY`（阿里云百炼 Wan）。不要向我要 Key，不要写入源码、README、日志或 Git，不要输出 Key 内容。这两个平台是实验性适配，不要用真实付费请求测试。
8. 最后用中文简短汇报：解压目录、是否安装并启用、版本、`HAPPYWAN_API_KEY` 是否已配置（只答是/否）、自带 ffmpeg/ffprobe 是否存在、我还需手动做什么。**不要为了验证而提交任何视频生成任务。**
