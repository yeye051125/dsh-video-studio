# DSH Video Studio · 视频工坊

> 一个为 **DeepSeek Harness（DSH）** 打造的视频创作侧栏插件：文生视频、图生视频、**原视频续写**、视频编辑、历史成片继续续写，一个页面完成。
>
> **如果觉得有用，就点一下 ⭐ Star 吧！** 你的 Star 能让更多 DSH 用户看到这个插件。

[![DSH](https://img.shields.io/badge/DeepSeek%20Harness-plugin-111827)](https://github.com/deepseek-ai/deepseek-harness)
[![Version](https://img.shields.io/badge/version-v1.3.0-blue)](https://github.com/yeye051125/dsh-video-studio/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

## ✨ 功能亮点

| 模式 | 能力 |
| --- | --- |
| **文 / 图生成** | 文生视频；参考图、首帧、尾帧；可选模型、时长、清晰度、画幅、音频 |
| **视频续写** ⭐ | 从原视频结尾向后续写；支持本地 MP4/MOV、直接拖入视频、选择历史成片或点“继续续写” |
| **续写成片方式二选一** | ① **合并成一个完整视频**：原片 + 新续写片段在本机自动拼接，原片不修改；② **仅保存后续片段**：只要模型新生成的续写视频 |
| **视频编辑** | 上传/拖入源视频 + 编辑指令，结果另存为新视频，不覆盖原片 |
| **生成记录** | 实时进度、成片播放、下载、“继续续写”、带确认的删除；重启或刷新后可恢复任务监控 |

v1.3.0 支持多个视频平台：

| 平台 / 模型 | 状态 | 需要配置的凭据 | 当前支持的创作能力 |
| --- | --- | --- | --- |
| **HappyWan（安数 MaaS）** | ✅ 已实测 | `HAPPYWAN_API_KEY` | 文生、参考图/首帧/尾帧、续写（合并/仅片段）、视频编辑 |
| **火山方舟 Seedance** | 🧪 实验性，尚未用真实 Key 实测 | `ARK_API_KEY` | 文生、单张参考图、首帧；模型 `doubao-seedance-2-0-260128`、`doubao-seedance-2-5-260628` |
| **阿里云百炼 通义万相** | 🧪 实验性，尚未用真实 Key 实测 | `DASHSCOPE_API_KEY` | `wan2.7-t2v` 文生视频 |

> **实验性** 表示：请求格式按官方文档实现，已通过本地模拟网关测试，但开发者没有这些平台的 Key，**没有做过真实付费调用验证**。账号是否开通、需要多少余额、可用地区与实际价格均以对应厂商为准。没有配置对应 Key 时，选项可以查看，但无法提交，也不会产生任何上游请求。

## 🚀 安装：只需要交给 AI

**不需要自己敲命令、改代码、装 ffmpeg。** 下载 Release 压缩包，把它交给你的 DSH，并附上下面这句话：

1. 打开 [Releases](https://github.com/yeye051125/dsh-video-studio/releases/latest)，下载 `HappyWan-DSH-Video-Studio-v1.3.0-Windows-x64.zip`。
2. 把压缩包发给 DSH，说：

```text
请帮我安装这个压缩包里的 DSH 视频工坊插件。按压缩包里的 INSTALL_PROMPT.md 操作，只做本地安装和检查，不要调用任何付费视频生成接口做测试。
```

3. 安装完成后刷新 DSH，左侧栏出现 **「视频生成」** 即为安装成功。

压缩包内置了 Windows x64 的 `ffmpeg.exe` 和 `ffprobe.exe`，续写合并可以直接用，不需要额外配置环境变量。

<details>
<summary>安装过程会发生什么？（给好奇的你）</summary>

- DSH 会把压缩包解压到稳定目录（提示词建议 `文档\DSH-Plugins`），然后用它的 `plugin_manager` 安装并启用 `happywan-video/plugin`。
- 插件的任务记录、成片、输入副本都保存在解压目录的上一级，不会上传到第三方；不要装完就删掉该目录。
- 详细要求已写在包内 [`INSTALL_PROMPT.md`](INSTALL_PROMPT.md)。安装提示词也明确要求 AI **不要为了验证而生成视频**。

</details>

当前在 **Windows x64 + DSH `0.3.0-rc.1`** 上测试。其他系统可从源码安装插件，但需要自行提供 `ffmpeg`/`ffprobe`（可用 `HAPPYWAN_FFMPEG`、`HAPPYWAN_FFPROBE` 指定），且未在这些系统上实测。

## 🔑 配置 Key：也可以交给 AI

插件源码和压缩包**不包含任何 API Key**。每个平台使用自己的凭据，不能混用。

### HappyWan（必填，已实测）

到安数 MaaS 控制台申请 `HAPPYWAN_API_KEY`，然后直接把 Key 交给你信任的本机 DSH，说：

```text
这是我的 HappyWan API Key：<你的 HAPPYWAN_API_KEY>。
请帮我写入本机 DSH 凭据的 refs.HAPPYWAN_API_KEY，保存到 ~/.dsh/.credentials.yaml。
不要写进插件源码、README、日志或 Git，也不要在回复里回显 Key。
```

### 想用其他视频模型？把对应 Key 交给 AI 配置就行

不需要自己改代码。例如：

- **火山方舟 Seedance**：对 DSH 说“这是我的火山方舟 API Key：`<你的 ARK_API_KEY>`，请帮我配置成 DSH 凭据的 `refs.ARK_API_KEY`，只在本机保存，不要回显、不要提交到 Git”。
- **阿里云百炼 通义万相**：对 DSH 说“这是我的阿里云百炼 API Key：`<你的 DASHSCOPE_API_KEY>`，请帮我配置成 DSH 凭据的 `refs.DASHSCOPE_API_KEY`，只在本机保存，不要回显、不要提交到 Git”。

配好后刷新插件页面，在「文 / 图生成」的 **视频平台 / 模型** 下拉里选择对应平台即可。没有对应 Key 的平台会显示“未配置 Key”，提交按钮禁用。

> ⚠️ 只把密钥交给你信任的本机 AI 助手；不要发到公开 Issue、截图、录屏或仓库。如果 Key 曾经公开泄露，请立刻到厂商后台作废并轮换。AI 助手实际写入了哪个文件、是否回显了 Key，由你自行确认；本项目不收集、不转发任何密钥。

可选环境变量：`HAPPYWAN_BASE_URL`、`ARK_BASE_URL`、`DASHSCOPE_BASE_URL` 用于覆盖默认网关地址；一般用户不需要设置。

## 🎬 怎么使用

### 1. 文 / 图生成

1. 在左侧打开 **视频生成**，默认就是「文 / 图生成」。
2. 顶部选择平台和模型。HappyWan 支持 Prime 优速版 / 标准版；实验性平台可选择 Seedance 或 Wan。
3. 填写提示词。也可以上传或把 JPG / PNG / WebP / GIF / BMP 图片直接拖进页面作为参考图、首帧或尾帧（不同平台支持范围不同）。
4. 选择时长、清晰度、画幅，以及是否生成音频（HappyWan / Seedance 可切换；Wan 由平台自动生成音频）。
5. 点击开始生成，右侧实时看进度，完成后播放或下载。

### 2. 视频续写（重点功能）

1. 切到 **「视频续写」**，或者直接在「文 / 图生成」页面拖入一个视频，会自动切过去。
2. 选源视频：上传/拖入 MP4 或 MOV（2–45 秒，本地直传最大 60 MB），从生成记录选择，或点历史成片上的 **「继续续写」**。
3. 可选填写“续写内容描述”。不填也可以，系统会自动附带标准指令：从视频结尾向后延长 N 秒并保持人物、服装、场景、动作和声音连贯。
4. 选择 **成片方式**：
   - **两个视频合起来**（默认）：模型返回后续片段后，本机 ffmpeg 自动把原片与新片段拼接为一条完整视频。规格一致时快速无损拼接；分辨率或编码不同时自动重编码到原片画幅并校验时长。
   - **后续视频单独保存**：只保存新生成的续写片段，作为独立短视频。
5. 续写时长默认 2 秒，可设 2–45 秒。点击开始续写；状态会经过 排队 → 生成 → 下载 →（合并版）**正在拼接** → 已完成。

续写和视频编辑目前仅支持已实测的 **HappyWan**。其他平台生成的成片也可以从历史记录作为源视频，用 HappyWan 继续续写。

### 3. 视频编辑

切到「视频编辑」，上传/拖入或选择历史视频，填写编辑指令（例如“转换为黏土动画风格，保持动作和运镜不变”），选择参数后提交。模型按原片智能处理，结果另存为新文件。

### 4. 历史记录与删除

- 成片卡片支持播放、下载、继续续写和删除；删除前有确认框。
- 删除续写任务会同时清理它自己的最终成片、续写中间片段和上传副本，**不会删除原片或其他任务**。
- 活动任务不能删除；删除已产生的生成费用不退。

## 💰 费用与安全说明

- **只有点击提交才开始一个付费任务**；打开页面、选模型、看历史、本地模拟测试都不会向视频平台发起请求。
- 界面中 HappyWan 的费用只是按公开单价的参考估算；实验性平台不提供估算。实际扣费以对应平台账单为准。
- 续写合并用的 ffmpeg 拼接在本机完成，不收模型费；单向续写按新增片段计费，最终以平台规则为准。
- 未配置对应 Key 时 Host 会在请求前拒绝；缺少 ffmpeg/ffprobe 时禁止提交合并版，避免“扣费后才发现不能合并”。
- 实验性平台没有真实 Key 实测，首次使用请先了解厂商计费与开通条件，不建议直接提交长时长高分辨率任务。

## 📁 项目结构

```text
.
├─ README.md
├─ INSTALL_PROMPT.md          # 交给 AI 的安装提示词
├─ LICENSE                    # 本项目代码：MIT
├─ THIRD_PARTY_NOTICES.md     # 第三方工具说明
└─ plugin/                    # 可直接安装的 DSH 插件包
   ├─ index.js                # Host：平台适配、任务持久化、ffmpeg 合并、本地流播放/删除
   ├─ client.js               # 手写客户端界面
   ├─ package.json
   ├─ cordis.patch.yml
   ├─ locale/                 # 中文 / English
   └─ docs/DETAIL.md          # 完整说明
```

Release 压缩包额外附带 Windows 的 `ffmpeg.exe` 与 `ffprobe.exe`，源码仓库不存放这两个大型二进制文件。

开发与验证记录见 [plugin/docs/DETAIL.md](plugin/docs/DETAIL.md)。再次感谢你的使用，**觉得有用请点一下 ⭐ Star！**

## 📄 License 与声明

- 本插件原创代码采用 [MIT License](LICENSE)。
- 内置/附带的 FFmpeg、ffprobe 属于各自第三方开源项目，遵循其 GPL 等许可证，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 本项目是个人开发的第三方 DSH 插件，与 DeepSeek、安数 MaaS、火山引擎、阿里云均无官方隶属或背书关系；各视频模型及服务受其各自条款和计费规则约束。

---

<p align="center"><strong>⭐ 如果这个插件对你有帮助，点一个 Star 支持一下吧！</strong></p>
