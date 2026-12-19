window.__ModuleLoader__.load({
  id: '@local/dsh-happywan-video',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React
    const NS = 'happywan-video'
    const PANEL_ID = 'happywan-video'

    const zh = {
      'panel.title': '视频生成',
      'header.title': 'HappyWan 视频工坊',
      'header.subtitle': '文生视频、图生视频、视频续写与视频编辑，一个页面完成',
      'header.checking': '正在连接…',
      'header.ready': '凭据已配置',
      'header.notConfigured': '未配置密钥',
      'error.notConfiguredHelp': '尚未配置密钥。请在 DSH 凭据文件 ~/.dsh/.credentials.yaml 的 refs 下添加 HAPPYWAN_API_KEY: <你的密钥>，保存后刷新页面。',
      'form.title': '开始创作',
      'mode.generate': '文 / 图生成',
      'mode.extend': '视频续写',
      'mode.edit': '视频编辑',
      'form.provider': '视频平台 / 模型',
      'provider.happywan': 'HappyWan（安数 MaaS）· 已实测',
      'provider.ark': '火山方舟 Seedance · 实验性',
      'provider.dashscope': '阿里云百炼 通义万相 · 实验性',
      'provider.configured':'Key 已配置',
      'provider.notConfigured':'未配置 Key',
      'provider.missingKey':'当前平台尚未配置。请在 DSH 凭据或环境变量中设置 {key}（{platform}控制台申请），不要复用 HappyWan 的 Key。',
      'provider.arkWarning':'实验性适配：请求格式依据火山方舟官方文档并只做过本地模拟测试，尚未用真实 Key 实测。官方文档提示开通 Seedance 2.0/2.5 系列可能需要账户余额 >200 元或对应资源包，且需在方舟控制台开通模型；可用性、价格与额度以厂商为准。未配置 ARK_API_KEY 时无法提交，也不会产生费用。',
      'provider.dashWarning':'实验性适配：请求格式依据阿里云百炼官方文档并只做过本地模拟测试，尚未用真实 Key 实测。当前只适配 wan2.7-t2v 文生视频；DASHSCOPE_API_KEY、地域 Endpoint 与已开通模型必须匹配，价格以百炼账单为准。未配置 DASHSCOPE_API_KEY 时无法提交，也不会产生费用。',
      'provider.experimental':'实验性',
      'provider.autoAudio':'自动音频',
      'provider.autoAudioHint':'该模型由平台按画面自动生成匹配音频，没有单独开关。',
      'provider.console.happywan':'安数 MaaS',
      'provider.console.ark':'火山方舟',
      'provider.console.dashscope':'阿里云百炼',
      'model.seedance20':'Seedance 2.0 · doubao-seedance-2-0-260128',
      'model.seedance25':'Seedance 2.5 · doubao-seedance-2-5-260628',
      'model.wan27':'通义万相 wan2.7-t2v · 文生视频',
      'form.prompt.generate': '画面描述',
      'form.prompt.extend': '续写内容描述',
      'form.prompt.edit': '编辑指令',
      'form.optional': '可选',
      'form.required': '必填',
      'form.promptPlaceholder.generate': '描述你想要的画面、人物动作、运镜和氛围…',
      'form.promptPlaceholder.extend': '例如：人物继续沿着江边向前走，镜头缓慢跟随，远处夕阳渐暗，环境声自然衔接…',
      'form.promptPlaceholder.edit': '例如：把整段视频转换为黏土动画风格，保持人物动作和镜头运动不变…',
      'form.promptHint.generate': '用“图1”指代上传的照片；描述越具体，画面和运镜越可控。',
      'form.promptHint.extend': '可不填。系统会自动加上“从@视频1 的结尾向后延长 N 秒并保持连贯”的指令，这里只需描述后续画面、动作、运镜或声音。',
      'form.promptHint.edit': '说明要修改的主体、风格、局部时间段或声音；原视频不会被覆盖。',
      'form.promptHint.ark':'实验性：Seedance 支持文生视频，以及单张参考图 / 首帧图；不支持在当前单图模式里使用尾帧。具体模型能力以火山方舟为准。',
      'form.promptHint.dashscope':'实验性：当前只适配通义万相 wan2.7-t2v 文生视频，必须填写提示词，不支持上传图片。',
      'form.rangeHint':'{min}–{max} 秒',
      'form.promptCount': '{n} / 25,000',
      'form.image': '参考图片',
      'form.imageOptional': '可选',
      'form.imageAdd': '上传参考图',
      'form.imageChange': '更换图片',
      'form.imageRemove': '移除图片',
      'form.imageHint': '支持 JPG / PNG / WebP / GIF / BMP，最大 30 MB · 可直接拖入',
      'form.imageRole': '图片用法',
      'form.role.reference': '参考图 · 保留人物 / 主体特征（推荐）',
      'form.role.first': '首帧 · 把这张图作为视频第一帧',
      'form.role.last': '尾帧 · 把这张图作为视频最后一帧',
      'drop.title': '松开鼠标，添加参考图',
      'drop.titleReplace': '松开鼠标，替换参考图',
      'drop.titleVideo': '松开鼠标，添加源视频',
      'drop.titleVideoReplace': '松开鼠标，替换源视频',
      'drop.titleVideoAuto': '松开鼠标，自动进入视频续写',
      'drop.titleWrongType': '当前模式需要视频文件',
      'drop.titleTextOnly': '当前平台仅支持文生视频',
      'drop.hintTextOnly': '通义万相 wan2.7-t2v 不接受图片；拖入视频会自动切换到 HappyWan 视频续写',
      'drop.hint': '把图片直接拖到页面任意位置即可',
      'drop.hintVideo': '把 MP4 / MOV 视频直接拖到页面任意位置即可',
      'drop.hintVideoAuto': '检测到视频文件，会自动切换到“视频续写”并作为源视频',
      'source.label': '源视频',
      'source.required': '必填',
      'source.add': '上传源视频',
      'source.change': '更换源视频',
      'source.remove': '移除视频',
      'source.removeAria': '移除已选择的源视频',
      'source.hint': 'MP4 / MOV，2–45 秒，本地直传最大 60 MB · 可直接拖入',
      'source.pickHistory': '从生成记录选择一条成片…',
      'source.noHistory': '暂无可用的历史成片',
      'source.fromHistory': '来自生成记录',
      'source.fromUpload': '本地视频',
      'source.metaDuration': '约 {n} 秒',
      'source.loadingMeta': '正在读取视频信息…',
      'extend.direction': '续写方向',
      'extend.directionValue': '向后续写 · 从原视频结尾继续',
      'extend.directionHint': 'HappyWan 的单向延长只返回新增片段；合并版会由本机自动把原片和新增片段拼接。',
      'extend.outputMode': '成片方式（二选一）',
      'extend.merged': '两个视频合起来',
      'extend.mergedDesc': '自动把原视频 + 续写片段拼接成一条完整的新视频；原片保持不变。',
      'extend.clip': '后续视频单独保存',
      'extend.clipDesc': '只保留新续写的后续片段，作为一个独立的短视频文件。',
      'extend.mergedTag': '合并成一个完整视频',
      'extend.clipTag': '仅保存后续片段',
      'extend.mergeTotal': '合并后约 {n} 秒',
      'extend.onlyExtension': '后续片段 {n} 秒',
      'extend.mergeToolsMissing': '未检测到本机 ffmpeg / ffprobe，无法自动合并，已禁止提交合并版（不会扣费）。请改选“后续视频单独保存”，或恢复 ffmpeg 环境后再试。',
      'form.duration': '时长（秒）',
      'form.durationHint': '2–45 秒',
      'form.extendDuration': '续写时长（秒）',
      'form.extendDurationHint': '2–45 秒 · 仅新增片段',
      'form.smartDurationValue': '智能（跟随原片）',
      'form.resolution': '清晰度',
      'form.ratio': '画幅比例',
      'form.model': '视频模型',
      'form.audio': '生成音频',
      'form.audioHint': '配乐、环境声与音效',
      'form.audioOn': '开启',
      'form.audioOff': '关闭',
      'res.480P': '480P · 标清',
      'res.720P': '720P · 高清（推荐）',
      'res.1080P': '1080P · 全高清',
      'res.4K': '4K · 超清（仅 Prime）',
      'ratio.adaptive': '自适应',
      'ratio.211': '21:9 · 宽银幕',
      'ratio.169': '16:9 · 横屏',
      'ratio.43': '4:3 · 经典',
      'ratio.11': '1:1 · 方形',
      'ratio.34': '3:4 · 竖版',
      'ratio.916': '9:16 · 竖屏',
      'model.prime': 'HappyWan-Prime · 优速版（推荐）',
      'model.standard': 'HappyWan · 标准版',
      'summary.seconds': '{n} 秒',
      'summary.audio': '含音频',
      'summary.muted': '静音',
      'summary.estimated': '参考费用约 ¥{price}（以实际账单为准）',
      'summary.estimatedUnknown': '费用按实际账单为准',
      'summary.editChip': '智能时长 · 跟随原片',
      'summary.editPrice': '按实际输出时长计费',
      'summary.experimentalNote':'这是实验性适配，尚未用真实 Key 实测；费用、模型可用性与参数限制以厂商官方账单和控制台为准。提交前请确认已使用对应平台的 Key。',
      'summary.audioAuto':'自动生成音频',
      'summary.note': '提交后自动排队、生成并保存到本机，通常需要 1–5 分钟；可以离开此页面。',
      'summary.extendNote': '单向续写只对新增片段计费，参考费用约 ¥{price}（以实际账单为准）。选择“合并成一个完整视频”后会在本机自动拼接，原片不会被修改。',
      'summary.extendNoteUnknown': '单向续写只对新增片段计费，参考价以实际账单为准。合并版会在本机自动拼接，原片不会被修改。',
      'summary.editNote': '编辑结果会另存为一条新视频，不会覆盖原片；费用按实际输出时长计费，以账单为准。可以离开此页面。',
      'form.submit': '开始生成',
      'form.submit.extend': '开始续写',
      'form.submit.edit': '开始编辑',
      'form.submitting': '正在提交…',
      'notice.submitted': '任务已提交，正在处理中…',
      'error.needInput': '请填写提示词或上传一张参考图片。',
      'error.duration': '时长必须是 2 到 45 之间的整数秒。',
      'error.extendDuration': '续写时长必须是 2 到 45 之间的整数秒。',
      'error.imageType': '请选择 JPG、PNG、WebP、GIF 或 BMP 图片。',
      'error.imageSize': '图片不能超过 30 MB。',
      'error.imageRead': '读取图片失败，请重新选择。',
      'error.needSource': '请先上传一个本地视频，或从生成记录里选择源视频。',
      'error.videoType': '请选择 MP4 或 MOV 格式的视频文件。',
      'error.videoSize': '本地直传的视频不能超过 60 MB，请先压缩或裁剪后再上传。',
      'error.videoRead': '读取视频失败，请重新选择。',
      'error.videoDuration': '视频时长需要在 2–45 秒之间。',
      'error.needEditPrompt': '请填写视频编辑指令。',
      'error.needWanPrompt': '通义万相 wan2.7-t2v 只支持文生视频，请填写提示词并移除图片。',
      'error.arkImageRole': 'Seedance 当前单图模式请选择“参考图”或“首帧”，尾帧需要首尾两张图，暂未适配。',
      'error.providerModel':'当前平台的这个模型或参数组合不受支持，请重新选择。',
      'error.rangeDuration':'当前模型的时长必须是 {min} 到 {max} 之间的整数秒。',
      'error.network': '网络连接失败，请检查连接后重试。',
      'error.submit': '提交失败，请稍后重试。',
      'error.state': '无法读取生成记录，正在自动重试…',
      'history.title': '生成记录',
      'history.count': '{n} 个任务',
      'history.loading': '正在读取生成记录…',
      'history.emptyTitle': '还没有生成记录',
      'history.emptyDesc': '填好左侧内容并点击“开始生成”或“开始续写”，视频会自动出现在这里。',
      'status.PENDING': '排队中',
      'status.RUNNING': '生成中',
      'status.DOWNLOADING': '下载中',
      'status.MERGING': '正在拼接',
      'status.SUCCEEDED': '已完成',
      'status.FAILED': '生成失败',
      'status.CANCELED': '已取消',
      'status.UNKNOWN': '状态未知',
      'progress.PENDING': '任务已提交，正在等待模型空闲…',
      'progress.RUNNING': '视频平台正在处理，通常需要 1–5 分钟或更久，可以关闭页面。',
      'progress.DOWNLOADING': '视频已生成，正在保存到本机…',
      'progress.MERGING': '续写片段已生成，正在本机拼接原片，请保持应用运行…',
      'job.elapsed': '已用时 {time}',
      'job.promptEmpty': '（未填写提示词）',
      'job.seconds': '{n} 秒',
      'job.audio': '含音频',
      'job.muted': '静音',
      'job.reference': '图生视频',
      'job.textOnly': '文生视频',
      'job.smartDuration': '智能时长',
      'job.resultSeconds': '成片约 {n} 秒',
      'job.tag.extendMerged': '视频续写 · 合并原片',
      'job.tag.extendClip': '视频续写 · 仅后续片段',
      'job.tag.edit': '视频编辑',
      'job.tag.ark':'火山方舟 Seedance · 实验性',
      'job.tag.dashscope':'通义万相 · 实验性',
      'job.download': '下载视频',
      'job.continue': '继续续写',
      'job.videoUnavailable': '任务已完成，但本地视频文件不可用。',
      'job.videoUnsupported': '当前环境不支持内嵌播放，请下载视频。',
      'job.failedPrefix': '失败原因：',
      'form.removeAria': '移除已上传的参考图',
      'job.deleteVideo': '删除视频',
      'job.deleteRecord': '删除记录',
      'job.deleteAria': '删除这个视频和生成记录',
      'delete.title': '删除视频和记录？',
      'delete.titleRecord': '删除这条生成记录？',
      'delete.descVideo': '将永久删除本机保存的视频文件（包括续写合并产生的中间片段）和这条生成记录，删除后无法恢复。已经产生的生成费用不会退还，原视频不受影响。',
      'delete.descRecord': '将永久删除这条生成记录，删除后无法恢复。',
      'delete.close': '关闭',
      'delete.cancel': '取消',
      'delete.confirm': '确认删除',
      'delete.pending': '正在删除…',
      'delete.errorFallback': '删除失败，请稍后重试。',
      'delete.network': '网络连接失败，未能删除，请检查连接后重试。',
    }

    const en = {
      'panel.title': 'Video generation',
      'header.title': 'HappyWan video studio',
      'header.subtitle': 'Text-to-video, image-to-video, video continuation, and video editing in one page.',
      'header.checking': 'Connecting…',
      'header.ready': 'Credentials configured',
      'header.notConfigured': 'Key not configured',
      'error.notConfiguredHelp': 'No API key is configured. Add HAPPYWAN_API_KEY: <your key> under refs in ~/.dsh/.credentials.yaml, save, and refresh this page.',
      'form.title': 'Create',
      'mode.generate': 'Text / image',
      'mode.extend': 'Continue video',
      'mode.edit': 'Edit video',
      'form.provider': 'Video platform / model',
      'provider.happywan': 'HappyWan (Ant Digital MaaS) · Verified',
      'provider.ark': 'Volcengine Ark Seedance · Experimental',
      'provider.dashscope': 'Alibaba Cloud Bailian Wan · Experimental',
      'provider.configured':'Key configured',
      'provider.notConfigured':'Key not configured',
      'provider.missingKey':'No key is configured for this platform. Add {key} in DSH credentials or environment variables (create it in the {platform} console). Do not reuse the HappyWan key.',
      'provider.arkWarning':'Experimental adapter: the request format follows Volcengine Ark official documentation and has only been tested against a local mock, not a real key. Ark docs state Seedance 2.0/2.5 access may require a balance above CNY 200 or a corresponding resource pack, and the model must be enabled in Ark. Availability, prices, and quota are set by the provider. Without ARK_API_KEY submission is disabled, so no charge is incurred.',
      'provider.dashWarning':'Experimental adapter: the request format follows Alibaba Cloud Bailian official documentation and has only been tested against a local mock, not a real key. Only wan2.7-t2v text-to-video is adapted. DASHSCOPE_API_KEY, regional endpoint, and enabled model must match. Billing is governed by Bailian. Without DASHSCOPE_API_KEY submission is disabled, so no charge is incurred.',
      'provider.experimental':'Experimental',
      'provider.autoAudio':'Automatic audio',
      'provider.autoAudioHint':'This model generates matching audio automatically; there is no separate switch.',
      'provider.console.happywan':'Ant Digital MaaS',
      'provider.console.ark':'Volcengine Ark',
      'provider.console.dashscope':'Alibaba Cloud Bailian',
      'model.seedance20':'Seedance 2.0 · doubao-seedance-2-0-260128',
      'model.seedance25':'Seedance 2.5 · doubao-seedance-2-5-260628',
      'model.wan27':'Wan wan2.7-t2v · text-to-video',
      'form.prompt.generate': 'Prompt',
      'form.prompt.extend': 'Continuation description',
      'form.prompt.edit': 'Editing instruction',
      'form.optional': 'optional',
      'form.required': 'required',
      'form.promptPlaceholder.generate': 'Describe the scene, motion, camera movement, and mood…',
      'form.promptPlaceholder.extend': 'For example: the person keeps walking along the river, camera slowly follows, sunset fades, ambience continues naturally…',
      'form.promptPlaceholder.edit': 'For example: turn the whole video into a clay animation while keeping the motion and camera unchanged…',
      'form.promptHint.generate': 'Use “图1” to refer to the uploaded photo. More detail gives more control.',
      'form.promptHint.extend': 'Optional. The app automatically adds “continue @视频1 backward for N seconds with natural continuity”; describe only what should happen next.',
      'form.promptHint.edit': 'Describe what to change: subject, style, a time segment, or audio. The original video is never overwritten.',
      'form.promptHint.ark':'Experimental: Seedance supports text-to-video and a single reference or first-frame image. A last frame needs a first+last pair and is not adapted in this single-image form. Model capabilities are governed by Volcengine Ark.',
      'form.promptHint.dashscope':'Experimental: only Wan wan2.7-t2v text-to-video is adapted. A prompt is required and images are not accepted.',
      'form.rangeHint':'{min}–{max} s',
      'form.promptCount': '{n} / 25,000',
      'form.image': 'Reference image',
      'form.imageOptional': 'optional',
      'form.imageAdd': 'Upload reference',
      'form.imageChange': 'Change image',
      'form.imageRemove': 'Remove image',
      'form.imageHint': 'JPG / PNG / WebP / GIF / BMP, up to 30 MB · drop it here',
      'form.imageRole': 'Image usage',
      'form.role.reference': 'Reference · preserve the person / subject (recommended)',
      'form.role.first': 'First frame · start the video from this image',
      'form.role.last': 'Last frame · end the video on this image',
      'drop.title': 'Release to add the reference image',
      'drop.titleReplace': 'Release to replace the reference image',
      'drop.titleVideo': 'Release to add the source video',
      'drop.titleVideoReplace': 'Release to replace the source video',
      'drop.titleVideoAuto': 'Release to switch to video continuation',
      'drop.titleWrongType': 'This mode needs a video file',
      'drop.titleTextOnly': 'This platform supports text-to-video only',
      'drop.hintTextOnly': 'Wan wan2.7-t2v does not accept images. Dropping a video switches to HappyWan continuation.',
      'drop.hint': 'Drop an image anywhere on this page',
      'drop.hintVideo': 'Drop an MP4 / MOV video anywhere on this page',
      'drop.hintVideoAuto': 'A video was detected. It will switch to Continue video and become the source.',
      'source.label': 'Source video',
      'source.required': 'required',
      'source.add': 'Upload source video',
      'source.change': 'Change video',
      'source.remove': 'Remove video',
      'source.removeAria': 'Remove the selected source video',
      'source.hint': 'MP4 / MOV, 2–45 seconds, local upload up to 60 MB · drop it here',
      'source.pickHistory': 'Choose a finished video from history…',
      'source.noHistory': 'No finished video available yet',
      'source.fromHistory': 'From generation history',
      'source.fromUpload': 'Local video',
      'source.metaDuration': 'about {n} s',
      'source.loadingMeta': 'Reading video metadata…',
      'extend.direction': 'Continuation direction',
      'extend.directionValue': 'Continue from the ending · backward extension',
      'extend.directionHint': 'A one-way extension returns only the new clip. Merged mode concatenates the original and the new clip locally.',
      'extend.outputMode': 'Final output (choose one)',
      'extend.merged': 'Combine both videos',
      'extend.mergedDesc': 'Automatically concatenate original + continuation into one new complete video. The original stays untouched.',
      'extend.clip': 'Keep only the new clip',
      'extend.clipDesc': 'Save only the newly generated continuation as its own separate short video.',
      'extend.mergedTag': 'Merged complete video',
      'extend.clipTag': 'New clip only',
      'extend.mergeTotal': 'about {n} s after merge',
      'extend.onlyExtension': 'new clip {n} s',
      'extend.mergeToolsMissing': 'Local ffmpeg / ffprobe was not detected. Merged submission is disabled so no charge is incurred. Choose “Keep only the new clip” or restore ffmpeg and try again.',
      'form.duration': 'Duration (seconds)',
      'form.durationHint': '2–45 s',
      'form.extendDuration': 'Continuation length (seconds)',
      'form.extendDurationHint': '2–45 s · new clip only',
      'form.smartDurationValue': 'Smart (follow source)',
      'form.resolution': 'Resolution',
      'form.ratio': 'Aspect ratio',
      'form.model': 'Video model',
      'form.audio': 'Generate audio',
      'form.audioHint': 'Music, ambience, and sound effects',
      'form.audioOn': 'On',
      'form.audioOff': 'Off',
      'res.480P': '480P · SD',
      'res.720P': '720P · HD (recommended)',
      'res.1080P': '1080P · Full HD',
      'res.4K': '4K · Ultra HD (Prime only)',
      'ratio.adaptive': 'Adaptive',
      'ratio.211': '21:9 · Cinema',
      'ratio.169': '16:9 · Landscape',
      'ratio.43': '4:3 · Classic',
      'ratio.11': '1:1 · Square',
      'ratio.34': '3:4 · Portrait',
      'ratio.916': '9:16 · Vertical',
      'model.prime': 'HappyWan-Prime · Fast (recommended)',
      'model.standard': 'HappyWan · Standard',
      'summary.seconds': '{n} seconds',
      'summary.audio': 'With audio',
      'summary.muted': 'Muted',
      'summary.estimated': 'Estimated ¥{price} (actual billing may vary)',
      'summary.estimatedUnknown': 'Billed by actual usage',
      'summary.editChip': 'Smart duration · follows source',
      'summary.editPrice': 'Billed by actual output length',
      'summary.experimentalNote':'This is an experimental adapter, not yet verified with a real key. Fees, model availability, and parameter limits are governed by the provider console and bill. Make sure the platform-specific key is configured before submitting.',
      'summary.audioAuto':'Automatic audio',
      'summary.note': 'Runs automatically after submission and saves the result locally. It usually takes 1–5 minutes; you can leave this page.',
      'summary.extendNote': 'A one-way extension bills only the new clip, estimated ¥{price} (actual billing may vary). Merged mode concatenates locally and never changes the original.',
      'summary.extendNoteUnknown': 'A one-way extension bills only the new clip; actual billing may vary. Merged mode concatenates locally and never changes the original.',
      'summary.editNote': 'The edited result is saved as a new video and never overwrites the source. Billing follows the actual output length. You can leave this page.',
      'form.submit': 'Generate video',
      'form.submit.extend': 'Start continuation',
      'form.submit.edit': 'Start editing',
      'form.submitting': 'Submitting…',
      'notice.submitted': 'Task submitted. Processing is in progress…',
      'error.needInput': 'Enter a prompt or upload a reference image.',
      'error.duration': 'Duration must be a whole number from 2 to 45 seconds.',
      'error.extendDuration': 'Continuation length must be a whole number from 2 to 45 seconds.',
      'error.imageType': 'Choose a JPG, PNG, WebP, GIF, or BMP image.',
      'error.imageSize': 'The image must be 30 MB or smaller.',
      'error.imageRead': 'Could not read the image. Choose it again.',
      'error.needSource': 'Upload a local video or choose a source video from history first.',
      'error.videoType': 'Choose an MP4 or MOV video file.',
      'error.videoSize': 'Local uploads are limited to 60 MB. Compress or trim the video before uploading.',
      'error.videoRead': 'Could not read the video. Choose it again.',
      'error.videoDuration': 'The video must be between 2 and 45 seconds long.',
      'error.needEditPrompt': 'Enter an editing instruction.',
      'error.needWanPrompt': 'Wan wan2.7-t2v only supports text-to-video. Enter a prompt and remove the image.',
      'error.arkImageRole': 'For Seedance choose Reference or First frame in this single-image mode. A last frame needs a first+last pair and is not adapted yet.',
      'error.providerModel':'This model or parameter combination is not supported for the selected platform. Choose again.',
      'error.rangeDuration':'This model requires a whole number of seconds from {min} to {max}.',
      'error.network': 'Network request failed. Check your connection and retry.',
      'error.submit': 'Submission failed. Try again shortly.',
      'error.state': 'Could not read generation history. Retrying…',
      'history.title': 'Generation history',
      'history.count': '{n} tasks',
      'history.loading': 'Loading generation history…',
      'history.emptyTitle': 'No videos yet',
      'history.emptyDesc': 'Fill in the form and generate or continue a video. Results will appear here.',
      'status.PENDING': 'Queued',
      'status.RUNNING': 'Processing',
      'status.DOWNLOADING': 'Downloading',
      'status.MERGING': 'Merging',
      'status.SUCCEEDED': 'Completed',
      'status.FAILED': 'Failed',
      'status.CANCELED': 'Canceled',
      'status.UNKNOWN': 'Unknown',
      'progress.PENDING': 'Task submitted. Waiting for model capacity…',
      'progress.RUNNING': 'The video platform is processing. This usually takes 1–5 minutes or longer; you can leave this page.',
      'progress.DOWNLOADING': 'The video is ready. Saving it locally…',
      'progress.MERGING': 'The continuation clip is ready. Merging it with the original locally; keep DSH running…',
      'job.elapsed': 'Elapsed {time}',
      'job.promptEmpty': '(No prompt)',
      'job.seconds': '{n} seconds',
      'job.audio': 'With audio',
      'job.muted': 'Muted',
      'job.reference': 'Image to video',
      'job.textOnly': 'Text to video',
      'job.smartDuration': 'Smart duration',
      'job.resultSeconds': 'result about {n} s',
      'job.tag.extendMerged': 'Video continuation · merged',
      'job.tag.extendClip': 'Video continuation · new clip only',
      'job.tag.edit': 'Video editing',
      'job.tag.ark':'Volcengine Ark Seedance · Experimental',
      'job.tag.dashscope':'Alibaba Wan · Experimental',
      'job.download': 'Download video',
      'job.continue': 'Continue this video',
      'job.videoUnavailable': 'The task completed, but the local video file is unavailable.',
      'job.videoUnsupported': 'Inline playback is unavailable. Download the video instead.',
      'job.failedPrefix': 'Reason: ',
      'form.removeAria': 'Remove the uploaded reference image',
      'job.deleteVideo': 'Delete video',
      'job.deleteRecord': 'Delete record',
      'job.deleteAria': 'Delete this video and generation record',
      'delete.title': 'Delete this video and record?',
      'delete.titleRecord': 'Delete this generation record?',
      'delete.descVideo': 'This permanently deletes the locally saved video files (including any intermediate continuation clip) and its record. It cannot be undone, charges already incurred are not refunded, and the original video is untouched.',
      'delete.descRecord': 'This permanently deletes the generation record. It cannot be undone.',
      'delete.close': 'Close',
      'delete.cancel': 'Cancel',
      'delete.confirm': 'Delete permanently',
      'delete.pending': 'Deleting…',
      'delete.errorFallback': 'Deletion failed. Try again shortly.',
      'delete.network': 'Network request failed. The video was not deleted.',
    }

    function formatMessage(template, vars) {
      return String(template).replace(/\{(\w+)\}/g, (match, key) => {
        const value = vars && vars[key]
        return value === undefined || value === null ? match : String(value)
      })
    }

    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes <= 0) return ''
      if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
      return `${Math.max(1, Math.round(bytes / 1024))} KB`
    }

    function formatTime(iso) {
      if (!iso) return ''
      const date = new Date(iso)
      if (Number.isNaN(date.getTime())) return ''
      try {
        const now = new Date()
        const sameDay = date.toDateString() === now.toDateString()
        return date.toLocaleString('zh-CN', {
          ...(sameDay ? {} : { month: '2-digit', day: '2-digit' }),
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      } catch {
        return ''
      }
    }

    function formatElapsed(totalSeconds) {
      const seconds = Math.max(0, Math.floor(totalSeconds))
      const minutes = Math.floor(seconds / 60)
      return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
    }

    function estimatePrice(duration, resolution) {
      const seconds = Number(duration)
      const rates = { '480P': 0.3, '720P': 0.6, '1080P': 1.2 }
      if (!Number.isInteger(seconds) || seconds < 2 || seconds > 45 || rates[resolution] === undefined) return null
      const price = Math.round(rates[resolution] * seconds * 100) / 100
      return Number.isInteger(price) ? String(price) : price.toFixed(2).replace(/0$/, '')
    }

    const RATIO_KEYS = {
      'adaptive': 'ratio.adaptive',
      '21:9': 'ratio.211',
      '16:9': 'ratio.169',
      '4:3': 'ratio.43',
      '1:1': 'ratio.11',
      '3:4': 'ratio.34',
      '9:16': 'ratio.916',
    }
    const RESOLUTIONS = ['480P', '720P', '1080P', '4K']
    const RATIOS = ['adaptive', '9:16', '16:9', '1:1', '3:4', '4:3', '21:9']
    const MODES = ['generate', 'extend', 'edit']
    const PROVIDERS = ['happywan', 'ark', 'dashscope']
    const DASHSCOPE_RATIOS = ['16:9', '9:16', '1:1', '4:3', '3:4']
    const DEFAULT_PROVIDER_MODEL = { happywan: 'happywan-prime', ark: 'doubao-seedance-2-0-260128', dashscope: 'wan2.7-t2v' }
    const ARK_MODELS = {
      'doubao-seedance-2-0-260128': { minDuration: 4, maxDuration: 15, resolutions: ['480P', '720P', '1080P'], modelKey: 'model.seedance20' },
      'doubao-seedance-2-5-260628': { minDuration: 4, maxDuration: 30, resolutions: ['480P', '720P', '1080P'], modelKey: 'model.seedance25' },
    }
    const ACTIVE_STATUSES = ['PENDING', 'RUNNING', 'DOWNLOADING', 'MERGING']
    const ACCEPTED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp']
    const IMAGE_MIME_BY_EXTENSION = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', bmp: 'image/bmp' }
    const VIDEO_MIME_BY_EXTENSION = { mp4: 'video/mp4', mov: 'video/quicktime' }
    const MAX_HISTORY_SOURCE_BYTES = 64 * 1024 * 1024

    function extensionOf(name) {
      return String(name || '').toLowerCase().split('.').pop()
    }

    function isVideoFile(file) {
      if (!file) return false
      return ['video/mp4', 'video/quicktime'].includes(file.type) || ['mp4', 'mov'].includes(extensionOf(file.name))
    }

    function Icon({ size = 18, children, viewBox = '0 0 24 24', fill = 'none' }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox,
        fill,
        stroke: fill === 'none' ? 'currentColor' : undefined,
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, children)
    }

    function FilmIcon({ size = 18 }) {
      return h(Icon, { size, viewBox: '0 0 24 24' },
        h('rect', { x: 3, y: 4.5, width: 18, height: 15, rx: 3.2 }),
        h('path', { d: 'M10 9.1l5.1 2.9L10 14.9z', fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M7 4.7v14.6M17 4.7v14.6', opacity: 0.55, strokeWidth: 1.3 }),
      )
    }

    function UploadIcon({ size = 16 }) {
      return h(Icon, { size },
        h('path', { d: 'M12 16V5M8 8.8l4-4 4 4' }),
        h('path', { d: 'M5 15.5v2.2A1.8 1.8 0 0 0 6.8 19.5h10.4a1.8 1.8 0 0 0 1.8-1.8v-2.2' }),
      )
    }

    function ImageIcon({ size = 22 }) {
      return h(Icon, { size },
        h('rect', { x: 3.2, y: 4.5, width: 17.6, height: 15, rx: 3 }),
        h('circle', { cx: 8.4, cy: 9.6, r: 1.45 }),
        h('path', { d: 'M4 16.5l4.5-4.1a1.5 1.5 0 0 1 2 0l3.2 2.9 1.8-1.6a1.5 1.5 0 0 1 2 0L20 16.4' }),
      )
    }

    function CloseIcon({ size = 14 }) {
      return h(Icon, { size, strokeWidth: 2 }, h('path', { d: 'M6 6l12 12M18 6L6 18' }))
    }

    function DownloadIcon({ size = 15 }) {
      return h(Icon, { size },
        h('path', { d: 'M12 4.5v10.6M8 11.5l4 4 4-4' }),
        h('path', { d: 'M5 16.5v1.8A1.7 1.7 0 0 0 6.7 20h10.6a1.7 1.7 0 0 0 1.7-1.7v-1.8' }),
      )
    }

    function TrashIcon({ size = 15 }) {
      return h(Icon, { size },
        h('path', { d: 'M4.5 6.8h15M9.4 6.8V4.9c0-.5.4-.9.9-.9h3.4c.5 0 .9.4.9.9v1.9M6.6 6.8l.8 11.4c0 .8.6 1.3 1.4 1.3h6.4c.8 0 1.4-.5 1.4-1.3l.8-11.4M10 10.4v5.6M14 10.4v5.6' }),
      )
    }

    function SparkIcon({ size = 16 }) {
      return h(Icon, { size }, h('path', { d: 'M12 3.8l1.75 4.9a2 2 0 0 0 1.2 1.2l4.9 1.75-4.9 1.75a2 2 0 0 0-1.2 1.2L12 19.5l-1.75-4.9a2 2 0 0 0-1.2-1.2l-4.9-1.75 4.9-1.75a2 2 0 0 0 1.2-1.2L12 3.8z', fill: 'currentColor', stroke: 'none' }))
    }

    function ContinueIcon({ size = 16 }) {
      return h(Icon, { size },
        h('path', { d: 'M4 12h12.5M12.5 7.5l4.5 4.5-4.5 4.5' }),
        h('path', { d: 'M20 5.5v13', opacity: 0.55 }),
      )
    }

    function EditIcon({ size = 15 }) {
      return h(Icon, { size },
        h('path', { d: 'M4.5 19.5l1-4.1L15.7 5.2a1.8 1.8 0 0 1 2.6 0l.5.5a1.8 1.8 0 0 1 0 2.6L8.6 18.5l-4.1 1z' }),
        h('path', { d: 'M14.1 6.8l3.1 3.1' }),
      )
    }

    const STYLE = `
      .hwv-root{position:relative;box-sizing:border-box;width:100%;height:100%;overflow-y:auto;background:var(--dsw-alias-bg-base,#131416);color:var(--dsw-alias-label-primary,#e8e9eb);-webkit-font-smoothing:antialiased;}
      .hwv-root *,.hwv-root *::before,.hwv-root *::after{box-sizing:border-box;}
      .hwv-shell{width:100%;max-width:1160px;margin:0 auto;padding:30px 32px 56px;display:flex;flex-direction:column;gap:24px;}
      .hwv-header{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;}
      .hwv-brand{display:flex;align-items:center;gap:14px;min-width:0;}
      .hwv-logo{width:46px;height:46px;border-radius:14px;flex:none;display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-brand-primary,#4d9fff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 15%,transparent);}
      .hwv-title{margin:0;font-size:23px;line-height:30px;font-weight:650;letter-spacing:.2px;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-subtitle{margin:3px 0 0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-pill{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 12px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-1,#1b1c20);font-size:12px;font-weight:550;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);white-space:nowrap;}
      .hwv-pill-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-idle-primary,#8b8f98);flex:none;}
      .hwv-pill--ready{color:var(--dsw-alias-state-success-primary,#4cc38a);}
      .hwv-pill--ready .hwv-pill-dot{background:var(--dsw-alias-state-success-primary,#4cc38a);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary,#4cc38a) 18%,transparent);}
      .hwv-pill--error{color:var(--dsw-alias-state-error-primary,#f56b6b);}
      .hwv-pill--error .hwv-pill-dot{background:var(--dsw-alias-state-error-primary,#f56b6b);}
      .hwv-grid{display:grid;grid-template-columns:minmax(0,1.07fr) minmax(0,.93fr);gap:20px;align-items:start;}
      .hwv-card{min-width:0;border-radius:16px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-1,#1b1c20);padding:22px;}
      .hwv-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;}
      .hwv-card-title{margin:0;font-size:15px;line-height:22px;font-weight:620;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-card-mark{width:28px;height:28px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-brand-primary,#4d9fff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 12%,transparent);flex:none;}
      .hwv-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;margin-bottom:18px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,#24262b);border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));}
      .hwv-tab{display:flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 6px;border:none;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary,#9aa0a6);font:inherit;font-size:12.5px;line-height:18px;font-weight:580;cursor:pointer;white-space:nowrap;transition:background .15s ease,color .15s ease;}
      .hwv-tab:hover:not(.hwv-tab--active){background:color-mix(in srgb,var(--dsw-alias-label-primary,#e8e9eb) 7%,transparent);color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-tab--active{background:var(--dsw-alias-brand-primary,#4d9fff);color:var(--dsw-alias-bg-base,#131416);font-weight:650;}
      .hwv-field{display:flex;flex-direction:column;gap:8px;margin-top:18px;}
      .hwv-field--first{margin-top:0;}
      .hwv-label-row{display:flex;align-items:center;justify-content:space-between;gap:12px;}
      .hwv-label{font-size:13px;line-height:19px;font-weight:580;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-sub-label{font-size:11px;font-weight:500;color:var(--dsw-alias-label-secondary,#9aa0a6);margin-left:6px;}
      .hwv-hint{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-count{font-size:11px;line-height:17px;color:var(--dsw-alias-label-secondary,#9aa0a6);font-variant-numeric:tabular-nums;white-space:nowrap;}
      .hwv-textarea{display:block;width:100%;min-height:174px;max-height:340px;resize:vertical;padding:13px 14px;border-radius:12px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-primary,#e8e9eb);font:inherit;font-size:13.5px;line-height:1.72;outline:none;transition:border-color .15s ease,box-shadow .15s ease;}
      .hwv-textarea--compact{min-height:124px;}
      .hwv-textarea::placeholder{color:var(--dsw-alias-label-secondary,#9aa0a6);opacity:.8;}
      .hwv-textarea:focus{border-color:var(--dsw-alias-brand-primary,#4d9fff);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 18%,transparent);}
      .hwv-upload{display:flex;align-items:center;gap:14px;padding:12px;border-radius:12px;border:1px dashed var(--dsw-alias-border-l2,rgba(255,255,255,.18));background:var(--dsw-alias-bg-layer-2,#24262b);transition:border-color .15s ease,background .15s ease;}
      .hwv-upload:hover{border-color:var(--dsw-alias-brand-primary,#4d9fff);}
      .hwv-upload--has{border-style:solid;border-color:var(--dsw-alias-border-l1,rgba(255,255,255,.09));}
      .hwv-upload--has:hover{border-color:var(--dsw-alias-brand-primary,#4d9fff);}
      .hwv-root--drag .hwv-upload{border-color:var(--dsw-alias-brand-primary,#4d9fff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 10%,var(--dsw-alias-bg-layer-2,#24262b));}
      .hwv-thumb{width:66px;height:88px;border-radius:9px;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;background:var(--dsw-alias-bg-base,#131416);color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-thumb img,.hwv-thumb video{display:block;width:100%;height:100%;object-fit:cover;}
      .hwv-upload-info{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:6px;}
      .hwv-upload-name{max-width:100%;font-size:13px;line-height:19px;font-weight:550;color:var(--dsw-alias-label-primary,#e8e9eb);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      .hwv-upload-meta{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-upload-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;max-width:100%;}
      .hwv-source-history{height:34px;font-size:12px;color:var(--dsw-alias-label-secondary,#9aa0a6);max-width:100%;}
      .hwv-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.18));background:transparent;color:var(--dsw-alias-label-primary,#e8e9eb);font:inherit;font-size:12.5px;line-height:18px;font-weight:550;cursor:pointer;transition:background .15s ease,border-color .15s ease;}
      .hwv-btn:hover{background:var(--dsw-alias-bg-overlay,#2c2f36);}
      .hwv-btn--icon{width:32px;padding:0;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-btn--icon:hover{color:var(--dsw-alias-state-error-primary,#f56b6b);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f56b6b) 40%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f56b6b) 10%,transparent);}
      .hwv-direction{display:flex;flex-direction:column;gap:7px;margin-top:18px;}
      .hwv-direction-value{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;height:32px;padding:0 11px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 10%,transparent);color:var(--dsw-alias-brand-primary,#4d9fff);font-size:12.5px;line-height:18px;font-weight:600;}
      .hwv-radio-group{display:flex;flex-direction:column;gap:8px;}
      .hwv-radio-card{display:flex;align-items:flex-start;gap:10px;padding:11px 12px;border-radius:11px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-2,#24262b);cursor:pointer;transition:border-color .15s ease,background .15s ease;}
      .hwv-radio-card:hover{border-color:var(--dsw-alias-border-l2,rgba(255,255,255,.2));}
      .hwv-radio-card--checked{border-color:var(--dsw-alias-brand-primary,#4d9fff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 7%,var(--dsw-alias-bg-layer-2,#24262b));}
      .hwv-radio-input{flex:none;width:16px;height:16px;margin:2px 0 0;accent-color:var(--dsw-alias-brand-primary,#4d9fff);cursor:pointer;}
      .hwv-radio-copy{display:flex;flex-direction:column;gap:2px;min-width:0;}
      .hwv-radio-title{font-size:13px;line-height:19px;font-weight:600;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-radio-desc{font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:18px;}
      .hwv-control{display:flex;flex-direction:column;gap:7px;min-width:0;}
      .hwv-input,.hwv-select{display:block;width:100%;height:38px;padding:0 11px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-primary,#e8e9eb);font:inherit;font-size:13px;line-height:20px;outline:none;transition:border-color .15s ease,box-shadow .15s ease;}
      .hwv-input:hover,.hwv-select:hover{border-color:var(--dsw-alias-border-l2,rgba(255,255,255,.18));}
      .hwv-input:focus,.hwv-select:focus{border-color:var(--dsw-alias-brand-primary,#4d9fff);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 18%,transparent);}
      .hwv-input[readonly]{color:var(--dsw-alias-label-secondary,#9aa0a6);cursor:default;}
      .hwv-select{cursor:pointer;padding-right:8px;}
      .hwv-select:disabled,.hwv-input:disabled{opacity:.6;cursor:not-allowed;}
      .hwv-select option{background:var(--dsw-alias-bg-layer-1,#1b1c20);color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-switch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:54px;margin-top:16px;padding:9px 12px;border-radius:11px;background:var(--dsw-alias-bg-layer-2,#24262b);border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));}
      .hwv-switch-copy{display:flex;flex-direction:column;gap:1px;min-width:0;}
      .hwv-switch-title{font-size:13px;line-height:19px;font-weight:570;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-switch-hint{font-size:11.5px;line-height:17px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-switch-wrap{display:flex;align-items:center;gap:8px;flex:none;}
      .hwv-switch-state{font-size:11.5px;color:var(--dsw-alias-label-secondary,#9aa0a6);min-width:24px;text-align:right;}
      .hwv-switch{position:relative;width:38px;height:22px;padding:0;border:none;border-radius:999px;background:var(--dsw-alias-border-l2,rgba(255,255,255,.2));cursor:pointer;flex:none;transition:background .15s ease;}
      .hwv-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary,#4d9fff);}
      .hwv-switch-knob{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s ease,background .15s ease;}
      .hwv-switch[aria-checked="true"] .hwv-switch-knob{background:var(--dsw-alias-bg-base,#131416);transform:translateX(16px);}
      .hwv-summary{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-top:18px;}
      .hwv-chip{display:inline-flex;align-items:center;height:25px;padding:0 9px;border-radius:999px;background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-secondary,#9aa0a6);font-size:11.5px;line-height:17px;font-weight:500;white-space:nowrap;}
      .hwv-summary-note{margin:9px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-actions{display:flex;align-items:center;gap:12px;margin-top:18px;}
      .hwv-submit{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:42px;border:none;border-radius:11px;background:var(--dsw-alias-brand-primary,#4d9fff);color:var(--dsw-alias-bg-base,#131416);font:inherit;font-size:14px;font-weight:650;line-height:20px;cursor:pointer;transition:filter .15s ease,opacity .15s ease;}
      .hwv-submit:hover:not(:disabled){filter:brightness(1.08);}
      .hwv-submit:active:not(:disabled){filter:brightness(.96);}
      .hwv-submit:disabled{opacity:.55;cursor:not-allowed;}
      .hwv-spinner{width:15px;height:15px;border-radius:50%;border:2px solid color-mix(in srgb,currentColor 28%,transparent);border-top-color:currentColor;animation:hwv-spin .8s linear infinite;flex:none;}
      .hwv-banner{margin-top:12px;padding:10px 12px;border-radius:10px;font-size:12.5px;line-height:19px;overflow-wrap:anywhere;}
      .hwv-banner--error{color:var(--dsw-alias-state-error-primary,#f56b6b);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f56b6b) 12%,transparent);}
      .hwv-banner--success{color:var(--dsw-alias-state-success-primary,#4cc38a);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#4cc38a) 12%,transparent);}
      .hwv-banner--warning{color:var(--dsw-alias-state-warn-primary,#f5b544);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#f5b544) 12%,transparent);}
      .hwv-history-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;}
      .hwv-history-count{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:999px;background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-secondary,#9aa0a6);font-size:11.5px;font-variant-numeric:tabular-nums;white-space:nowrap;}
      .hwv-jobs{display:flex;flex-direction:column;gap:14px;}
      .hwv-job{display:flex;flex-direction:column;gap:11px;padding:14px;border-radius:13px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-2,#24262b);min-width:0;}
      .hwv-job--featured{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 38%,var(--dsw-alias-border-l1,rgba(255,255,255,.09)));}
      .hwv-job-head{display:flex;align-items:center;justify-content:space-between;gap:10px;}
      .hwv-job-status{display:inline-flex;align-items:center;gap:6px;font-size:12px;line-height:18px;font-weight:620;white-space:nowrap;}
      .hwv-job-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex:none;}
      .hwv-tone--pending{color:var(--dsw-alias-state-warn-primary,#f5b544);}
      .hwv-tone--running{color:var(--dsw-alias-brand-primary,#4d9fff);}
      .hwv-tone--running .hwv-job-dot{animation:hwv-pulse 1.4s ease-in-out infinite;}
      .hwv-tone--success{color:var(--dsw-alias-state-success-primary,#4cc38a);}
      .hwv-tone--error{color:var(--dsw-alias-state-error-primary,#f56b6b);}
      .hwv-tone--idle{color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-job-time{font-size:11.5px;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);white-space:nowrap;font-variant-numeric:tabular-nums;}
      .hwv-job-prompt{margin:0;font-size:13px;line-height:1.64;color:var(--dsw-alias-label-primary,#e8e9eb);white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
      .hwv-video-wrap{display:flex;align-items:center;justify-content:center;min-height:120px;padding:8px;border-radius:11px;background:var(--dsw-alias-bg-base,#131416);}
      .hwv-video{display:block;width:auto;height:auto;max-width:100%;max-height:410px;border-radius:8px;background:var(--dsw-alias-bg-base,#131416);outline:none;}
      .hwv-video:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d9fff);outline-offset:2px;}
      .hwv-progress{height:4px;border-radius:999px;overflow:hidden;background:var(--dsw-alias-bg-base,#131416);position:relative;}
      .hwv-progress-bar{position:absolute;top:0;bottom:0;left:-40%;width:40%;border-radius:inherit;background:var(--dsw-alias-brand-primary,#4d9fff);animation:hwv-progress 1.45s ease-in-out infinite;}
      .hwv-progress-text{margin:8px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-job-meta{display:flex;flex-wrap:wrap;gap:6px;}
      .hwv-meta-tag{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:6px;background:var(--dsw-alias-bg-base,#131416);color:var(--dsw-alias-label-secondary,#9aa0a6);font-size:11px;line-height:16px;font-weight:500;white-space:nowrap;}
      .hwv-job-error{padding:8px 10px;border-radius:9px;font-size:12.5px;line-height:19px;overflow-wrap:anywhere;color:var(--dsw-alias-state-error-primary,#f56b6b);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f56b6b) 11%,transparent);}
      .hwv-download{align-self:flex-start;display:inline-flex;align-items:center;justify-content:center;gap:7px;height:34px;padding:0 14px;border-radius:9px;background:var(--dsw-alias-brand-primary,#4d9fff);color:var(--dsw-alias-bg-base,#131416);font-size:12.5px;line-height:18px;font-weight:650;text-decoration:none;transition:filter .15s ease;}
      .hwv-download:hover{filter:brightness(1.08);}
      .hwv-job-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
      .hwv-continue{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.18));background:transparent;color:var(--dsw-alias-label-primary,#e8e9eb);font:inherit;font-size:12.5px;line-height:18px;font-weight:550;cursor:pointer;transition:color .15s ease,border-color .15s ease,background .15s ease;}
      .hwv-continue:hover{color:var(--dsw-alias-brand-primary,#4d9fff);border-color:var(--dsw-alias-brand-primary,#4d9fff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 9%,transparent);}
      .hwv-delete{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:34px;padding:0 12px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.18));background:transparent;color:var(--dsw-alias-label-secondary,#9aa0a6);font:inherit;font-size:12.5px;line-height:18px;font-weight:550;cursor:pointer;transition:color .15s ease,border-color .15s ease,background .15s ease;}
      .hwv-delete:hover:not(:disabled){color:var(--dsw-alias-state-error-primary,#f56b6b);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f56b6b) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f56b6b) 10%,transparent);}
      .hwv-delete:disabled{opacity:.55;cursor:not-allowed;}
      .hwv-drop-overlay{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:none;background:color-mix(in srgb,var(--dsw-alias-bg-base,#131416) 76%,transparent);backdrop-filter:blur(2px);}
      .hwv-drop-card{display:flex;flex-direction:column;align-items:center;gap:7px;width:min(360px,100%);padding:30px 26px;border-radius:18px;border:2px dashed var(--dsw-alias-brand-primary,#4d9fff);background:var(--dsw-alias-bg-layer-1,#1b1c20);text-align:center;box-shadow:0 16px 44px rgba(0,0,0,.28);}
      .hwv-drop-icon{width:54px;height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;margin-bottom:3px;color:var(--dsw-alias-brand-primary,#4d9fff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 14%,transparent);}
      .hwv-drop-title{font-size:16px;line-height:24px;font-weight:650;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-drop-hint{font-size:12.5px;line-height:19px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-modal-mask{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in srgb,var(--dsw-alias-bg-base,#131416) 68%,transparent);backdrop-filter:blur(3px);}
      .hwv-modal{width:min(430px,100%);max-height:calc(100vh - 48px);overflow:auto;display:flex;flex-direction:column;gap:14px;padding:22px 24px 24px;border-radius:16px;border:1px solid var(--dsw-alias-border-l1,rgba(255,255,255,.09));background:var(--dsw-alias-bg-layer-1,#1b1c20);color:var(--dsw-alias-label-primary,#e8e9eb);box-shadow:0 20px 56px rgba(0,0,0,.38);}
      .hwv-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px;}
      .hwv-modal-title{margin:0;font-size:16px;line-height:24px;font-weight:650;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-modal-close{width:28px;height:28px;padding:0;flex:none;display:inline-flex;align-items:center;justify-content:center;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,#9aa0a6);cursor:pointer;transition:background .15s ease,color .15s ease;}
      .hwv-modal-close:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-modal-close:disabled{opacity:.55;cursor:not-allowed;}
      .hwv-modal-desc{margin:0;font-size:13.5px;line-height:22px;color:var(--dsw-alias-label-primary,#e8e9eb);overflow-wrap:anywhere;}
      .hwv-modal-prompt{margin:0;padding:10px 12px;border-radius:10px;background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-secondary,#9aa0a6);font-size:12.5px;line-height:19px;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;}
      .hwv-modal-info{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary,#9aa0a6);overflow-wrap:anywhere;}
      .hwv-modal-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:2px;}
      .hwv-modal-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:34px;padding:0 14px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.18));background:transparent;color:var(--dsw-alias-label-primary,#e8e9eb);font:inherit;font-size:13px;line-height:20px;font-weight:550;cursor:pointer;transition:background .15s ease,filter .15s ease,opacity .15s ease;}
      .hwv-modal-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,#24262b);}
      .hwv-modal-btn--danger{border-color:transparent;background:var(--dsw-alias-state-error-primary,#f56b6b);color:#fff;font-weight:650;}
      .hwv-modal-btn--danger:hover:not(:disabled){background:var(--dsw-alias-state-error-primary,#f56b6b);filter:brightness(1.08);}
      .hwv-modal-btn:disabled{opacity:.55;cursor:not-allowed;}
      .hwv-empty{min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:7px;padding:30px 20px;}
      .hwv-empty-icon{width:56px;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;margin-bottom:5px;background:var(--dsw-alias-bg-layer-2,#24262b);color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-empty-title{margin:0;font-size:14px;line-height:22px;font-weight:600;color:var(--dsw-alias-label-primary,#e8e9eb);}
      .hwv-empty-desc{margin:0;max-width:270px;font-size:12.5px;line-height:20px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-loading{display:flex;align-items:center;justify-content:center;gap:9px;min-height:180px;font-size:12.5px;color:var(--dsw-alias-label-secondary,#9aa0a6);}
      .hwv-loading-spinner{width:16px;height:16px;border-radius:50%;border:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4d9fff) 28%,transparent);border-top-color:var(--dsw-alias-brand-primary,#4d9fff);animation:hwv-spin .8s linear infinite;flex:none;}
      .hwv-root button:focus-visible,.hwv-root a:focus-visible,.hwv-root input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4d9fff);outline-offset:2px;}
      @keyframes hwv-spin{to{transform:rotate(360deg);}}
      @keyframes hwv-pulse{0%,100%{opacity:1;transform:scale(1);}50%{opacity:.35;transform:scale(.8);}}
      @keyframes hwv-progress{0%{left:-40%;width:40%;}50%{left:28%;width:48%;}100%{left:100%;width:32%;}}
      @media (max-width:960px){.hwv-grid{grid-template-columns:minmax(0,1fr);}}
      @media (max-width:620px){.hwv-shell{padding:22px 18px 44px;}.hwv-card{padding:18px;}.hwv-controls{grid-template-columns:minmax(0,1fr);}.hwv-title{font-size:20px;}.hwv-tab{font-size:12px;}}
      @media (prefers-reduced-motion:reduce){.hwv-spinner,.hwv-loading-spinner,.hwv-progress-bar,.hwv-tone--running .hwv-job-dot{animation:none;}.hwv-progress-bar{left:0;width:100%;opacity:.5;}}
    `

    function toneForStatus(status) {
      if (status === 'SUCCEEDED') return 'success'
      if (status === 'FAILED' || status === 'CANCELED' || status === 'UNKNOWN') return 'error'
      if (status === 'RUNNING' || status === 'DOWNLOADING' || status === 'MERGING') return 'running'
      if (status === 'PENDING') return 'pending'
      return 'idle'
    }

    function statusKey(status) {
      return ['PENDING', 'RUNNING', 'DOWNLOADING', 'MERGING', 'SUCCEEDED', 'FAILED', 'CANCELED', 'UNKNOWN'].includes(status)
        ? `status.${status}` : 'status.UNKNOWN'
    }

    function JobCard({ job, featured, t, onRequestDelete, onContinue }) {
      const status = job.status || 'UNKNOWN'
      const tone = toneForStatus(status)
      const active = ACTIVE_STATUSES.includes(status)
      const operation = job.operation || 'generate'
      const outputMode = job.outputMode || 'single'
      const ratioKey = RATIO_KEYS[job.ratio]
      const meta = []
      if (operation === 'edit' || job.duration === -1) {
        meta.push(t('job.smartDuration'))
      } else if (job.duration !== null && job.duration !== undefined) {
        meta.push(formatMessage(t('job.seconds'), { n: job.duration }))
      }
      if (job.resultDuration && ((operation === 'extend' && outputMode === 'merged') || operation === 'edit')) {
        meta.push(formatMessage(t('job.resultSeconds'), { n: Number(job.resultDuration).toFixed(1) }))
      }
      if (job.resolution) meta.push(job.resolution)
      if (ratioKey) meta.push(t(ratioKey))
      meta.push(job.audio ? t('job.audio') : t('job.muted'))
      if (operation === 'extend') meta.push(t(outputMode === 'merged' ? 'job.tag.extendMerged' : 'job.tag.extendClip'))
      else if (operation === 'edit') meta.push(t('job.tag.edit'))
      else meta.push(job.hasReference ? t('job.reference') : t('job.textOnly'))
      if (job.provider === 'ark') meta.push(t('job.tag.ark'))
      else if (job.provider === 'dashscope') meta.push(t('job.tag.dashscope'))
      if (job.status === 'SUCCEEDED' && job.bytes > 0) meta.push(formatBytes(job.bytes))

      let progressText = ''
      if (active) {
        const baseKey = status === 'DOWNLOADING' ? 'progress.DOWNLOADING' : status === 'MERGING' ? 'progress.MERGING' : status === 'PENDING' ? 'progress.PENDING' : 'progress.RUNNING'
        progressText = t(baseKey)
        if (job.submittedAt) {
          const started = Date.parse(job.submittedAt)
          if (!Number.isNaN(started)) progressText += ` ${formatMessage(t('job.elapsed'), { time: formatElapsed((Date.now() - started) / 1000) })}`
        }
      }

      const children = [
        h('div', { className: 'hwv-job-head', key: 'head' },
          h('span', { className: `hwv-job-status hwv-tone--${tone}`, role: 'status', 'aria-live': 'polite' },
            h('span', { className: 'hwv-job-dot', 'aria-hidden': 'true' }),
            t(statusKey(status)),
          ),
          h('time', { className: 'hwv-job-time', dateTime: job.submittedAt || undefined }, formatTime(job.submittedAt)),
        ),
      ]

      const promptText = job.prompt ? job.prompt : (job.hasReference ? '' : t('job.promptEmpty'))
      if (promptText) children.push(h('p', { className: 'hwv-job-prompt', key: 'prompt', title: job.prompt || undefined }, promptText))

      const hasVideo = status === 'SUCCEEDED' && job.videoAvailable && Boolean(job.videoUrl)
      if (hasVideo) {
        children.push(h('div', { className: 'hwv-video-wrap', key: 'video' },
          h('video', {
            className: 'hwv-video',
            controls: true,
            playsInline: true,
            preload: 'metadata',
            src: job.videoUrl,
            'aria-label': job.prompt || job.taskId,
          }, t('job.videoUnsupported')),
        ))
      }

      if (active) {
        children.push(h('div', { key: 'progress' },
          h('div', { className: 'hwv-progress', role: 'progressbar', 'aria-label': t(statusKey(status)) },
            h('div', { className: 'hwv-progress-bar' }),
          ),
          h('p', { className: 'hwv-progress-text' }, progressText),
        ))
      }

      if ((status === 'FAILED' || status === 'CANCELED' || status === 'UNKNOWN') && job.error) {
        children.push(h('div', { className: 'hwv-job-error', role: 'alert', key: 'error' }, `${t('job.failedPrefix')}${job.error}`))
      } else if (status === 'SUCCEEDED' && !job.videoAvailable) {
        children.push(h('div', { className: 'hwv-job-error', role: 'alert', key: 'error' }, t('job.videoUnavailable')))
      }

      if (meta.length > 0) {
        children.push(h('div', { className: 'hwv-job-meta', key: 'meta' },
          ...meta.map((label, index) => h('span', { className: 'hwv-meta-tag', key: String(index) }, label)),
        ))
      }

      const actions = []
      if (hasVideo) {
        const extension = job.outputFormat || 'mp4'
        actions.push(h('a', {
          className: 'hwv-download',
          key: 'download',
          href: `${job.videoUrl}&download=1`,
          download: `happywan-${String(job.taskId).slice(0, 8)}.${extension}`,
        }, h(DownloadIcon, { size: 15 }), t('job.download')))
        if (job.bytes <= MAX_HISTORY_SOURCE_BYTES) {
          actions.push(h('button', {
            type: 'button',
            key: 'continue',
            className: 'hwv-continue',
            onClick: () => { if (typeof onContinue === 'function') onContinue(job) },
          }, h(ContinueIcon, { size: 15 }), t('job.continue')))
        }
      }
      if (!active) {
        const deleteLabel = hasVideo ? 'job.deleteVideo' : 'job.deleteRecord'
        actions.push(h('button', {
          type: 'button',
          key: 'delete',
          className: 'hwv-delete',
          title: t('job.deleteAria'),
          'aria-label': `${t(deleteLabel)}：${job.prompt ? job.prompt.slice(0, 60) : job.taskId}`,
          onClick: () => { if (typeof onRequestDelete === 'function') onRequestDelete(job) },
        }, h(TrashIcon, { size: 15 }), t(deleteLabel)))
      }
      if (actions.length > 0) children.push(h('div', { className: 'hwv-job-actions', key: 'actions' }, actions))

      return h('article', { className: `hwv-job${featured ? ' hwv-job--featured' : ''}` }, children)
    }

    function VideoStudio({ t }) {
      const [server, setServer] = useState({ loading: true, configured: true, tools: null, jobs: [] })
      const [stateError, setStateError] = useState(null)
      const [mode, setMode] = useState('generate')
      const [provider, setProvider] = useState('happywan')
      const [prompts, setPrompts] = useState({ generate: '', extend: '', edit: '' })
      const [image, setImage] = useState(null)
      const [imageRole, setImageRole] = useState('reference_image')
      const [sourceVideo, setSourceVideo] = useState(null)
      const [outputMode, setOutputMode] = useState('merged')
      const [model, setModel] = useState('happywan-prime')
      const [duration, setDuration] = useState('10')
      const [resolution, setResolution] = useState('720P')
      const [ratio, setRatio] = useState('9:16')
      const [audio, setAudio] = useState(true)
      const [submitting, setSubmitting] = useState(false)
      const [formError, setFormError] = useState(null)
      const [notice, setNotice] = useState(null)
      const [dragActive, setDragActive] = useState(false)
      const [dragKind, setDragKind] = useState(null)
      const [deleteTarget, setDeleteTarget] = useState(null)
      const [deleteBusy, setDeleteBusy] = useState(false)
      const [deleteError, setDeleteError] = useState(null)
      const rootRef = useRef(null)
      const fileInputRef = useRef(null)
      const dragDepthRef = useRef(0)
      const inFlightRef = useRef(false)
      const disposedRef = useRef(false)

      const prompt = prompts[mode] || ''
      const setPrompt = value => setPrompts(previous => ({ ...previous, [mode]: value }))

      const refreshState = useCallback(async () => {
        if (inFlightRef.current) return
        inFlightRef.current = true
        try {
          const response = await fetch('api/happywan-video.state', { cache: 'no-store' })
          let body = null
          try {
            body = await response.json()
          } catch {
            body = null
          }
          if (!response.ok || !body || body.ok !== true) throw new Error((body && body.error) || t('error.state'))
          if (disposedRef.current) return
          setServer({ loading: false, configured: body.configured !== false, providers: body.providers || null, tools: body.tools || null, jobs: Array.isArray(body.jobs) ? body.jobs : [] })
          setStateError(null)
        } catch (error) {
          if (disposedRef.current) return
          setStateError(error instanceof TypeError ? t('error.state') : (error && error.message) || t('error.state'))
          setServer(previous => ({ ...previous, loading: false }))
        } finally {
          inFlightRef.current = false
        }
      }, [t])

      useEffect(() => {
        disposedRef.current = false
        let stopped = false
        let timer = null
        const tick = async () => {
          if (stopped) return
          await refreshState()
          if (!stopped) timer = setTimeout(tick, 2500)
        }
        void tick()
        return () => {
          stopped = true
          disposedRef.current = true
          if (timer !== null) clearTimeout(timer)
        }
      }, [refreshState])

      const switchMode = next => {
        if (next === mode || submitting) return
        setMode(next)
        setFormError(null)
        setNotice(null)
        if (next !== 'generate') {
          if (provider !== 'happywan') {
            setImage(null)
            setImageRole('reference_image')
            setModel('happywan-prime')
            setResolution('720P')
            setAudio(true)
          }
          setProvider('happywan')
        }
        if (next === 'generate') {
          setDuration('10')
          setRatio('9:16')
        } else if (next === 'extend') {
          setDuration('2')
          setRatio('adaptive')
        } else {
          setDuration('-1')
          setRatio('adaptive')
        }
      }

      const chooseFile = () => {
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
          fileInputRef.current.click()
        }
      }

      const acceptImageFile = file => {
        if (!file) return
        setFormError(null)
        setNotice(null)
        if (mode === 'generate' && provider === 'dashscope') {
          setFormError(t('error.needWanPrompt'))
          return
        }
        const mime = ACCEPTED_IMAGE_MIME.includes(file.type) ? file.type : IMAGE_MIME_BY_EXTENSION[extensionOf(file.name)]
        if (!mime) {
          setFormError(t('error.imageType'))
          return
        }
        if (file.size > 30 * 1024 * 1024) {
          setFormError(t('error.imageSize'))
          return
        }
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result !== 'string' || !reader.result.startsWith('data:image/')) {
            setFormError(t('error.imageRead'))
            return
          }
          if (disposedRef.current) return
          setImage({ dataUrl: reader.result, name: file.name || 'image', size: file.size, mime })
          setFormError(null)
        }
        reader.onerror = () => {
          if (!disposedRef.current) setFormError(t('error.imageRead'))
        }
        const source = file.type === mime ? file : new Blob([file], { type: mime })
        reader.readAsDataURL(source)
      }

      const acceptSourceVideoFile = file => {
        if (!file) return
        setFormError(null)
        setNotice(null)
        const mime = ['video/mp4', 'video/quicktime'].includes(file.type) ? file.type : VIDEO_MIME_BY_EXTENSION[extensionOf(file.name)]
        if (!mime) {
          setFormError(t('error.videoType'))
          return
        }
        if (file.size > 60 * 1024 * 1024) {
          setFormError(t('error.videoSize'))
          return
        }
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result !== 'string' || !reader.result.startsWith('data:video/')) {
            setFormError(t('error.videoRead'))
            return
          }
          if (disposedRef.current) return
          setSourceVideo({ kind: 'upload', name: file.name || 'video', size: file.size, mime, dataUrl: reader.result, previewUrl: reader.result, duration: null, width: null, height: null })
          setFormError(null)
        }
        reader.onerror = () => {
          if (!disposedRef.current) setFormError(t('error.videoRead'))
        }
        const source = file.type === mime ? file : new Blob([file], { type: mime })
        reader.readAsDataURL(source)
      }

      const onFileChange = event => {
        const file = event.target && event.target.files && event.target.files[0]
        if (event.target) event.target.value = ''
        if (!file) return
        if (mode === 'generate') {
          if (isVideoFile(file)) {
            if (provider !== 'happywan') {
              setProvider('happywan')
              setModel('happywan-prime')
              setResolution('720P')
              setAudio(true)
              setImage(null)
              setImageRole('reference_image')
            }
            setMode('extend')
            setDuration('2')
            setRatio('adaptive')
            acceptSourceVideoFile(file)
          } else {
            acceptImageFile(file)
          }
        } else if (isVideoFile(file)) {
          acceptSourceVideoFile(file)
        } else {
          setFormError(t('error.videoType'))
        }
      }

      const onSourceMetadata = event => {
        const video = event.currentTarget
        const loadedDuration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null
        setSourceVideo(previous => previous ? {
          ...previous,
          duration: loadedDuration || previous.duration,
          width: video.videoWidth || previous.width,
          height: video.videoHeight || previous.height,
        } : previous)
        if (loadedDuration !== null && (loadedDuration < 1.9 || loadedDuration > 45.5)) setFormError(t('error.videoDuration'))
      }

      const removeImage = () => {
        setImage(null)
        setImageRole('reference_image')
        setFormError(null)
      }

      const removeSourceVideo = () => {
        setSourceVideo(null)
        setFormError(null)
      }

      const applyHistorySource = (job, targetMode, options = {}) => {
        if (!job || job.status !== 'SUCCEEDED' || !job.videoAvailable || !job.videoUrl) return
        if (targetMode) setMode(targetMode)
        const previewName = (job.prompt || '').replace(/\s+/g, ' ').trim()
        const durationValue = Number(job.resultDuration || job.duration)
        setSourceVideo({
          kind: 'history',
          taskId: job.taskId,
          name: previewName ? `${previewName.slice(0, 24)} · ${job.taskId.slice(0, 8)}` : `历史成片 · ${job.taskId.slice(0, 8)}`,
          size: job.bytes,
          mime: job.outputFormat === 'mov' ? 'video/quicktime' : 'video/mp4',
          previewUrl: job.videoUrl,
          duration: Number.isFinite(durationValue) && durationValue > 1 ? durationValue : null,
          width: null,
          height: null,
        })
        if (targetMode === 'edit') {
          setPrompts(previous => ({ ...previous, edit: options.resetPrompt ? '' : previous.edit }))
          setDuration('-1')
          setRatio('adaptive')
        } else {
          if (options.resetPrompt) setPrompts(previous => ({ ...previous, extend: '' }))
          if (options.resetDuration) setDuration('2')
          setRatio('adaptive')
        }
        if (job.provider && job.provider !== 'happywan') {
          setProvider('happywan')
          setImage(null)
          setImageRole('reference_image')
        }
        if (job.provider === 'happywan' && ['happywan-prime', 'happywan'].includes(job.model)) setModel(job.model)
        else if (job.provider && job.provider !== 'happywan') setModel('happywan-prime')
        if (RESOLUTIONS.includes(job.resolution) && !(job.resolution === '4K' && model !== 'happywan-prime')) setResolution(job.resolution)
        if (typeof job.audio === 'boolean') setAudio(job.audio)
        setFormError(null)
        setNotice(null)
        if (options.scrollTop) {
          requestAnimationFrame(() => {
            try {
              if (rootRef.current) rootRef.current.scrollTo({ top: 0, behavior: 'smooth' })
            } catch {}
          })
        }
      }

      const continueFromJob = job => {
        applyHistorySource(job, 'extend', { resetPrompt: true, resetDuration: true, scrollTop: true })
      }

      const changeRole = event => {
        const nextRole = event.target.value
        setImageRole(nextRole)
        if (nextRole !== 'reference_image') setRatio('adaptive')
      }

      const changeModel = event => {
        const nextModel = event.target.value
        setModel(nextModel)
        if (nextModel !== 'happywan-prime' && resolution === '4K') setResolution('720P')
      }

      const changeProvider = event => {
        const nextProvider = event.target.value
        if (nextProvider === provider) return
        setProvider(nextProvider)
        setModel(DEFAULT_PROVIDER_MODEL[nextProvider] || 'happywan-prime')
        setImage(null)
        setImageRole('reference_image')
        setResolution('720P')
        setAudio(true)
        setDuration('5')
        setRatio('16:9')
        setFormError(null)
        setNotice(null)
      }

      const hasFilePayload = event => {
        const transfer = event && event.dataTransfer
        if (!transfer) return false
        if (transfer.files && transfer.files.length > 0) return true
        const types = transfer.types
        if (!types) return false
        for (let index = 0; index < types.length; index++) {
          if (String(types[index]).toLowerCase() === 'files') return true
        }
        return false
      }

      const detectDragKind = event => {
        const transfer = event && event.dataTransfer
        if (!transfer) return null
        const items = transfer.items
        if (items) {
          for (let index = 0; index < items.length; index++) {
            const item = items[index]
            if (!item || item.kind !== 'file') continue
            const type = String(item.type || '')
            if (type.startsWith('video/')) return 'video'
            if (type.startsWith('image/')) return 'image'
          }
        }
        const files = transfer.files
        if (files && files.length > 0) {
          if (isVideoFile(files[0])) return 'video'
          if (String(files[0].type || '').startsWith('image/')) return 'image'
        }
        return null
      }

      const onDragEnter = event => {
        if (!hasFilePayload(event)) return
        event.preventDefault()
        event.stopPropagation()
        dragDepthRef.current += 1
        const kind = detectDragKind(event)
        if (kind) setDragKind(kind)
        setDragActive(true)
      }

      const onDragOver = event => {
        if (!hasFilePayload(event) && !dragActive) return
        event.preventDefault()
        event.stopPropagation()
        if (event.dataTransfer) {
          try {
            event.dataTransfer.dropEffect = 'copy'
          } catch {}
        }
        const kind = detectDragKind(event)
        if (kind) setDragKind(kind)
        if (!dragActive) setDragActive(true)
      }

      const onDragLeave = event => {
        if (!dragActive && !hasFilePayload(event)) return
        event.preventDefault()
        event.stopPropagation()
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
        if (dragDepthRef.current === 0) {
          setDragActive(false)
          setDragKind(null)
        }
      }

      const onDrop = event => {
        if (!hasFilePayload(event)) return
        event.preventDefault()
        event.stopPropagation()
        dragDepthRef.current = 0
        setDragActive(false)
        setDragKind(null)
        const files = event.dataTransfer && event.dataTransfer.files
        const file = files && files[0]
        if (!file) return
        if (isVideoFile(file)) {
          if (mode === 'generate') {
            if (provider !== 'happywan') {
              setProvider('happywan')
              setModel('happywan-prime')
              setResolution('720P')
              setAudio(true)
              setImage(null)
              setImageRole('reference_image')
            }
            setMode('extend')
            setDuration('2')
            setRatio('adaptive')
          }
          acceptSourceVideoFile(file)
        } else if (mode === 'generate') {
          acceptImageFile(file)
        } else {
          setFormError(t('error.videoType'))
        }
      }

      const seconds = Number(duration)
      const effectiveProvider = mode === 'generate' ? provider : 'happywan'
      const providerMeta = server.providers ? server.providers[effectiveProvider] : null
      const providerConfigured = providerMeta ? providerMeta.configured === true : effectiveProvider === 'happywan' ? server.configured !== false : false
      const providerKeyRef = providerMeta?.keyRef || (effectiveProvider === 'ark' ? 'ARK_API_KEY' : effectiveProvider === 'dashscope' ? 'DASHSCOPE_API_KEY' : 'HAPPYWAN_API_KEY')
      const modelSpec = effectiveProvider === 'ark' ? ARK_MODELS[model] : null
      const durationBounds = effectiveProvider === 'ark'
        ? { min: modelSpec?.minDuration || 4, max: modelSpec?.maxDuration || 15 }
        : effectiveProvider === 'dashscope' ? { min: 2, max: 15 } : { min: 2, max: 45 }
      const price = effectiveProvider === 'happywan' ? estimatePrice(duration, resolution) : null
      const trimmedPromptLength = prompt.length
      const isFrameRole = Boolean(image) && imageRole !== 'reference_image'
      const jobs = server.jobs || []
      const hasActiveJob = jobs.some(job => ACTIVE_STATUSES.includes(job.status))
      const historyVideos = jobs.filter(job => job.status === 'SUCCEEDED' && job.videoAvailable && job.videoUrl && Number(job.bytes || 0) <= MAX_HISTORY_SOURCE_BYTES)
      const toolsKnownMissing = server.tools !== null && (!server.tools.ffmpeg || !server.tools.ffprobe)
      const mergeToolsMissing = mode === 'extend' && outputMode === 'merged' && toolsKnownMissing
      const canSubmit = !submitting && providerConfigured && !mergeToolsMissing

      const handleSubmit = async event => {
        if (event && typeof event.preventDefault === 'function') event.preventDefault()
        if (submitting) return
        setFormError(null)
        setNotice(null)
        const trimmed = prompt.trim()
        const durationNumber = Number(duration)
        let payload
        if (mode === 'generate') {
          if (provider === 'dashscope') {
            if (!trimmed || image) {
              setFormError(t('error.needWanPrompt'))
              return
            }
            if (!Number.isInteger(durationNumber) || durationNumber < 2 || durationNumber > 15) {
              setFormError(formatMessage(t('error.rangeDuration'), { min: 2, max: 15 }))
              return
            }
            payload = { mode: 'generate', provider, prompt: trimmed, duration: durationNumber, resolution, ratio, audio: true, model }
          } else if (provider === 'ark') {
            if (!trimmed && !image) {
              setFormError(t('error.needInput'))
              return
            }
            if (image && imageRole === 'last_frame') {
              setFormError(t('error.arkImageRole'))
              return
            }
            if (!Number.isInteger(durationNumber) || durationNumber < durationBounds.min || durationNumber > durationBounds.max) {
              setFormError(formatMessage(t('error.rangeDuration'), { min: durationBounds.min, max: durationBounds.max }))
              return
            }
            payload = {
              mode: 'generate',
              provider,
              prompt: trimmed,
              ...(image ? { imageDataUrl: image.dataUrl, imageRole } : {}),
              duration: durationNumber,
              resolution,
              ratio: isFrameRole ? 'adaptive' : ratio,
              audio,
              model,
            }
          } else {
            if (!trimmed && !image) {
              setFormError(t('error.needInput'))
              return
            }
            if (!Number.isInteger(durationNumber) || durationNumber < 2 || durationNumber > 45) {
              setFormError(t('error.duration'))
              return
            }
            payload = {
              mode: 'generate',
              provider: 'happywan',
              prompt: trimmed,
              ...(image ? { imageDataUrl: image.dataUrl, imageRole } : {}),
              duration: durationNumber,
              resolution,
              ratio: isFrameRole ? 'adaptive' : ratio,
              audio,
              model,
            }
          }
        } else if (mode === 'extend') {
          if (!sourceVideo) {
            setFormError(t('error.needSource'))
            return
          }
          if (!Number.isInteger(durationNumber) || durationNumber < 2 || durationNumber > 45) {
            setFormError(t('error.extendDuration'))
            return
          }
          if (typeof sourceVideo.duration === 'number' && (sourceVideo.duration < 1.9 || sourceVideo.duration > 45.5)) {
            setFormError(t('error.videoDuration'))
            return
          }
          payload = {
            mode: 'extend',
            provider: 'happywan',
            prompt: trimmed,
            outputMode,
            duration: durationNumber,
            resolution,
            audio,
            model,
            ...(sourceVideo.kind === 'history'
              ? { sourceKind: 'history', sourceTaskId: sourceVideo.taskId }
              : { sourceKind: 'upload', videoDataUrl: sourceVideo.dataUrl, videoName: sourceVideo.name }),
          }
        } else {
          if (!sourceVideo) {
            setFormError(t('error.needSource'))
            return
          }
          if (!trimmed) {
            setFormError(t('error.needEditPrompt'))
            return
          }
          if (typeof sourceVideo.duration === 'number' && (sourceVideo.duration < 1.9 || sourceVideo.duration > 45.5)) {
            setFormError(t('error.videoDuration'))
            return
          }
          payload = {
            mode: 'edit',
            provider: 'happywan',
            prompt: trimmed,
            duration: -1,
            resolution,
            audio,
            model,
            ...(sourceVideo.kind === 'history'
              ? { sourceKind: 'history', sourceTaskId: sourceVideo.taskId }
              : { sourceKind: 'upload', videoDataUrl: sourceVideo.dataUrl, videoName: sourceVideo.name }),
          }
        }
        setSubmitting(true)
        try {
          const response = await fetch('api/happywan-video.submit', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          })
          let body = null
          try {
            body = await response.json()
          } catch {
            body = null
          }
          if (!response.ok || !body || body.ok !== true || !body.job) {
            throw new Error((body && body.error) || t('error.submit'))
          }
          if (disposedRef.current) return
          const created = body.job
          setServer(previous => ({ ...previous, loading: false, jobs: [created, ...(previous.jobs || []).filter(job => job.taskId !== created.taskId)] }))
          setNotice(t('notice.submitted'))
          void refreshState()
        } catch (error) {
          if (disposedRef.current) return
          setFormError(error instanceof TypeError ? t('error.network') : (error && error.message) || t('error.submit'))
        } finally {
          if (!disposedRef.current) setSubmitting(false)
        }
      }

      const requestDelete = job => {
        if (!job || deleteBusy) return
        setDeleteError(null)
        setDeleteTarget(job)
      }

      const closeDelete = () => {
        if (deleteBusy) return
        setDeleteTarget(null)
        setDeleteError(null)
      }

      const confirmDelete = async () => {
        if (!deleteTarget || deleteBusy) return
        setDeleteBusy(true)
        setDeleteError(null)
        const removedId = deleteTarget.taskId
        try {
          const response = await fetch('api/happywan-video.delete', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ taskId: removedId }),
          })
          let body = null
          try {
            body = await response.json()
          } catch {
            body = null
          }
          if (!response.ok || !body || body.ok !== true) {
            throw new Error((body && body.error) || t('delete.errorFallback'))
          }
          if (disposedRef.current) return
          setServer(previous => ({ ...previous, jobs: (previous.jobs || []).filter(job => job.taskId !== removedId) }))
          setSourceVideo(previous => previous && previous.kind === 'history' && previous.taskId === removedId ? null : previous)
          setDeleteTarget(null)
          setDeleteError(null)
          setNotice(null)
          void refreshState()
        } catch (error) {
          if (disposedRef.current) return
          setDeleteError(error instanceof TypeError ? t('delete.network') : (error && error.message) || t('delete.errorFallback'))
        } finally {
          if (!disposedRef.current) setDeleteBusy(false)
        }
      }

      const statusPillClass = server.loading ? '' : (!providerConfigured ? ' hwv-pill--error' : ' hwv-pill--ready')
      const statusPillText = server.loading ? t('header.checking') : (providerConfigured ? t('header.ready') : t('header.notConfigured'))

      const allowedResolutions = effectiveProvider === 'ark'
        ? (modelSpec?.resolutions || ['480P', '720P'])
        : effectiveProvider === 'dashscope' ? ['720P', '1080P'] : RESOLUTIONS
      const resolutionOptions = allowedResolutions.map(value => h('option', {
        key: value,
        value,
        disabled: value === '4K' && model !== 'happywan-prime',
      }, t(`res.${value}`)))
      const ratioOptions = (effectiveProvider === 'dashscope' ? DASHSCOPE_RATIOS : RATIOS).map(value => h('option', { key: value, value }, t(RATIO_KEYS[value])))

      const tabs = h('div', { className: 'hwv-tabs', role: 'tablist', 'aria-label': t('form.title') },
        ...MODES.map(item => h('button', {
          key: item,
          type: 'button',
          role: 'tab',
          'aria-selected': mode === item,
          className: `hwv-tab${mode === item ? ' hwv-tab--active' : ''}`,
          onClick: () => switchMode(item),
        }, item === 'generate' ? h(SparkIcon, { size: 15 }) : item === 'extend' ? h(ContinueIcon, { size: 15 }) : h(EditIcon, { size: 14 }), t(`mode.${item}`))),
      )

      const providerField = mode === 'generate'
        ? h('div', { className: 'hwv-field hwv-field--first', key: 'provider' },
          h('div', { className: 'hwv-label-row' },
            h('label', { className: 'hwv-label', htmlFor: 'hwv-provider' }, t('form.provider')),
            h('span', { className: 'hwv-count', style: providerConfigured ? undefined : { color: 'var(--dsw-alias-state-error-primary,#f56b6b)' } }, t(providerConfigured ? 'provider.configured' : 'provider.notConfigured')),
          ),
          h('select', { id: 'hwv-provider', className: 'hwv-select', value: provider, onChange: changeProvider },
            ...PROVIDERS.map(id => h('option', { key: id, value: id }, t(`provider.${id}`))),
          ),
          effectiveProvider === 'ark' ? h('div', { className: 'hwv-banner hwv-banner--warning', role: 'note', style: { marginTop: 0 } }, t('provider.arkWarning')) : null,
          effectiveProvider === 'dashscope' ? h('div', { className: 'hwv-banner hwv-banner--warning', role: 'note', style: { marginTop: 0 } }, t('provider.dashWarning')) : null,
          !providerConfigured ? h('div', { className: 'hwv-banner hwv-banner--error', role: 'alert', style: { marginTop: 0 } }, formatMessage(t('provider.missingKey'), { key: providerKeyRef, platform: t(`provider.console.${effectiveProvider}`) })) : null,
        )
        : null
      const promptHintKey = mode === 'generate' && effectiveProvider !== 'happywan' ? `form.promptHint.${effectiveProvider}` : `form.promptHint.${mode}`
      const promptLabelKey = `form.prompt.${mode}`
      const promptField = h('div', { className: 'hwv-field' },
        h('div', { className: 'hwv-label-row' },
          h('label', { className: 'hwv-label', htmlFor: 'hwv-prompt' }, t(promptLabelKey),
            mode === 'extend' ? h('span', { className: 'hwv-sub-label' }, t('form.optional')) : mode === 'edit' ? h('span', { className: 'hwv-sub-label' }, t('form.required')) : null,
          ),
          h('span', { className: 'hwv-count' }, formatMessage(t('form.promptCount'), { n: trimmedPromptLength.toLocaleString('en-US') })),
        ),
        h('textarea', {
          id: 'hwv-prompt',
          className: `hwv-textarea${mode === 'generate' ? '' : ' hwv-textarea--compact'}`,
          value: prompt,
          rows: mode === 'generate' ? 8 : 5,
          maxLength: effectiveProvider === 'dashscope' ? 5000 : 25000,
          placeholder: t(`form.promptPlaceholder.${mode}`),
          onChange: event => { setPrompt(event.target.value); if (formError) setFormError(null); if (notice) setNotice(null) },
          spellCheck: false,
        }),
        h('p', { className: 'hwv-hint' }, t(promptHintKey)),
      )

      const imageSection = mode === 'generate' && effectiveProvider !== 'dashscope' ? h('div', { className: 'hwv-field', key: 'image' },
        h('div', { className: 'hwv-label-row' },
          h('label', { className: 'hwv-label', htmlFor: 'hwv-upload-button' }, t('form.image'), h('span', { className: 'hwv-sub-label' }, t('form.imageOptional'))),
        ),
        image
          ? h('div', { className: 'hwv-upload hwv-upload--has' },
            h('div', { className: 'hwv-thumb' }, h('img', { src: image.dataUrl, alt: image.name })),
            h('div', { className: 'hwv-upload-info' },
              h('div', { className: 'hwv-upload-name', title: image.name }, image.name),
              h('div', { className: 'hwv-upload-meta' }, formatBytes(image.size)),
              h('div', { className: 'hwv-upload-actions' },
                h('button', { id: 'hwv-upload-button', type: 'button', className: 'hwv-btn', onClick: chooseFile }, h(UploadIcon, { size: 14 }), t('form.imageChange')),
                h('button', { type: 'button', className: 'hwv-btn hwv-btn--icon', onClick: removeImage, title: t('form.imageRemove'), 'aria-label': t('form.removeAria') }, h(CloseIcon, { size: 14 })),
              ),
            ),
          )
          : h('div', { className: 'hwv-upload' },
            h('div', { className: 'hwv-thumb' }, h(ImageIcon, { size: 24 })),
            h('div', { className: 'hwv-upload-info' },
              h('div', { className: 'hwv-upload-meta' }, t('form.imageHint')),
              h('div', { className: 'hwv-upload-actions' },
                h('button', { id: 'hwv-upload-button', type: 'button', className: 'hwv-btn', onClick: chooseFile }, h(UploadIcon, { size: 14 }), t('form.imageAdd')),
              ),
            ),
          ),
        image
          ? h('div', { className: 'hwv-control' },
            h('label', { className: 'hwv-label', htmlFor: 'hwv-role' }, t('form.imageRole')),
            h('select', { id: 'hwv-role', className: 'hwv-select', value: imageRole, onChange: changeRole },
              h('option', { value: 'reference_image' }, t('form.role.reference')),
              h('option', { value: 'first_frame' }, t('form.role.first')),
              effectiveProvider === 'ark' ? null : h('option', { value: 'last_frame' }, t('form.role.last')),
            ),
          )
          : null,
      ) : null

      const sourceMetaParts = []
      if (sourceVideo) {
        sourceMetaParts.push(t(sourceVideo.kind === 'history' ? 'source.fromHistory' : 'source.fromUpload'))
        if (typeof sourceVideo.duration === 'number' && sourceVideo.duration > 0) sourceMetaParts.push(formatMessage(t('source.metaDuration'), { n: Math.round(sourceVideo.duration * 10) / 10 }))
        else sourceMetaParts.push(t('source.loadingMeta'))
        if (sourceVideo.size) sourceMetaParts.push(formatBytes(sourceVideo.size))
      }

      const historyPicker = h('select', {
        className: 'hwv-select hwv-source-history',
        value: '',
        disabled: historyVideos.length === 0,
        'aria-label': t('source.pickHistory'),
        onChange: event => {
          const job = historyVideos.find(item => item.taskId === event.target.value)
          if (job) applyHistorySource(job, mode, { resetDuration: false })
        },
      },
        h('option', { value: '' }, historyVideos.length > 0 ? t('source.pickHistory') : t('source.noHistory')),
        ...historyVideos.map(job => h('option', { key: job.taskId, value: job.taskId },
          `${formatTime(job.submittedAt)} · ${(job.prompt || job.taskId).replace(/\s+/g, ' ').slice(0, 34)}`,
        )),
      )

      const sourceSection = mode !== 'generate'
        ? h('div', { className: 'hwv-field', key: 'source' },
          h('div', { className: 'hwv-label-row' },
            h('label', { className: 'hwv-label', htmlFor: 'hwv-upload-button' }, t('source.label'), h('span', { className: 'hwv-sub-label' }, t('source.required'))),
          ),
          sourceVideo
            ? h('div', { className: 'hwv-upload hwv-upload--has' },
              h('div', { className: 'hwv-thumb' },
                h('video', { src: sourceVideo.previewUrl, muted: true, playsInline: true, preload: 'metadata', onLoadedMetadata: onSourceMetadata, 'aria-hidden': 'true' }),
              ),
              h('div', { className: 'hwv-upload-info' },
                h('div', { className: 'hwv-upload-name', title: sourceVideo.name }, sourceVideo.name),
                h('div', { className: 'hwv-upload-meta' }, sourceMetaParts.join(' · ')),
                h('div', { className: 'hwv-upload-actions' },
                  h('button', { id: 'hwv-upload-button', type: 'button', className: 'hwv-btn', onClick: chooseFile }, h(UploadIcon, { size: 14 }), t('source.change')),
                  h('button', { type: 'button', className: 'hwv-btn hwv-btn--icon', onClick: removeSourceVideo, title: t('source.remove'), 'aria-label': t('source.removeAria') }, h(CloseIcon, { size: 14 })),
                  historyPicker,
                ),
              ),
            )
            : h('div', { className: 'hwv-upload' },
              h('div', { className: 'hwv-thumb' }, h(FilmIcon, { size: 26 })),
              h('div', { className: 'hwv-upload-info' },
                h('div', { className: 'hwv-upload-meta' }, t('source.hint')),
                h('div', { className: 'hwv-upload-actions' },
                  h('button', { id: 'hwv-upload-button', type: 'button', className: 'hwv-btn', onClick: chooseFile }, h(UploadIcon, { size: 14 }), t('source.add')),
                  historyPicker,
                ),
              ),
            ),
        )
        : null

      const extendOptions = mode === 'extend'
        ? [
          h('div', { className: 'hwv-direction', key: 'direction' },
            h('span', { className: 'hwv-label' }, t('extend.direction')),
            h('span', { className: 'hwv-direction-value' }, h(ContinueIcon, { size: 15 }), t('extend.directionValue')),
            h('p', { className: 'hwv-hint' }, t('extend.directionHint')),
          ),
          h('div', { className: 'hwv-field', key: 'output-mode' },
            h('span', { className: 'hwv-label' }, t('extend.outputMode')),
            h('div', { className: 'hwv-radio-group', role: 'radiogroup', 'aria-label': t('extend.outputMode') },
              ...['merged', 'clip'].map(value => h('label', {
                key: value,
                className: `hwv-radio-card${outputMode === value ? ' hwv-radio-card--checked' : ''}`,
              },
              h('input', {
                type: 'radio',
                className: 'hwv-radio-input',
                name: 'hwv-output-mode',
                value,
                checked: outputMode === value,
                onChange: () => { setOutputMode(value); if (formError) setFormError(null) },
              }),
              h('span', { className: 'hwv-radio-copy' },
                h('span', { className: 'hwv-radio-title' }, t(`extend.${value}`)),
                h('span', { className: 'hwv-radio-desc' }, t(`extend.${value}Desc`)),
              ))),
            ),
          ),
          mergeToolsMissing ? h('div', { className: 'hwv-banner hwv-banner--warning', role: 'status', key: 'tools-warning', style: { marginTop: 0 } }, t('extend.mergeToolsMissing')) : null,
        ]
        : []

      const modelOptions = effectiveProvider === 'ark'
        ? Object.entries(ARK_MODELS).map(([id, spec]) => h('option', { key: id, value: id }, t(spec.modelKey)))
        : effectiveProvider === 'dashscope'
          ? [h('option', { key: 'wan2.7-t2v', value: 'wan2.7-t2v' }, t('model.wan27'))]
          : [h('option', { key: 'happywan-prime', value: 'happywan-prime' }, t('model.prime')), h('option', { key: 'happywan', value: 'happywan' }, t('model.standard'))]
      const modelControl = h('div', { className: 'hwv-control', key: 'model' },
        h('label', { className: 'hwv-label', htmlFor: 'hwv-model' }, t('form.model')),
        h('select', { id: 'hwv-model', className: 'hwv-select', value: model, onChange: changeModel }, ...modelOptions),
      )

      const durationControl = mode === 'edit'
        ? h('div', { className: 'hwv-control', key: 'duration' },
          h('label', { className: 'hwv-label', htmlFor: 'hwv-duration' }, t('form.duration')),
          h('input', { id: 'hwv-duration', className: 'hwv-input', type: 'text', value: t('form.smartDurationValue'), readOnly: true, 'aria-readonly': 'true' }),
        )
        : h('div', { className: 'hwv-control', key: 'duration' },
          h('label', { className: 'hwv-label', htmlFor: 'hwv-duration' },
            t(mode === 'extend' ? 'form.extendDuration' : 'form.duration'),
            h('span', { className: 'hwv-sub-label' }, mode === 'extend'
              ? t('form.extendDurationHint')
              : effectiveProvider === 'happywan' ? t('form.durationHint') : formatMessage(t('form.rangeHint'), durationBounds)),
          ),
          h('input', {
            id: 'hwv-duration',
            className: 'hwv-input',
            type: 'number',
            min: durationBounds.min,
            max: durationBounds.max,
            step: 1,
            inputMode: 'numeric',
            value: duration,
            onChange: event => { setDuration(event.target.value); if (formError) setFormError(null) },
          }),
        )

      const ratioControl = mode === 'generate'
        ? h('div', { className: 'hwv-control', key: 'ratio' },
          h('label', { className: 'hwv-label', htmlFor: 'hwv-ratio' }, t('form.ratio')),
          h('select', { id: 'hwv-ratio', className: 'hwv-select', value: isFrameRole ? 'adaptive' : ratio, disabled: isFrameRole, onChange: event => setRatio(event.target.value) }, ratioOptions),
        )
        : h('div', { className: 'hwv-control', key: 'ratio' },
          h('label', { className: 'hwv-label', htmlFor: 'hwv-ratio' }, t('form.ratio')),
          h('select', { id: 'hwv-ratio', className: 'hwv-select', value: 'adaptive', disabled: true, onChange: () => {} },
            h('option', { value: 'adaptive' }, t('ratio.adaptive')),
          ),
        )

      const chips = []
      if (mode === 'generate') {
        chips.push(formatMessage(t('summary.seconds'), { n: Number.isFinite(seconds) && duration !== '' ? seconds : '—' }))
        chips.push(resolution)
        chips.push(t(RATIO_KEYS[isFrameRole ? 'adaptive' : ratio] || 'ratio.adaptive'))
        if (effectiveProvider === 'dashscope') chips.push(t('summary.audioAuto'))
        else chips.push(t(audio ? 'summary.audio' : 'summary.muted'))
        if (effectiveProvider !== 'happywan') chips.push(t('provider.experimental'))
        chips.push(price === null ? t('summary.estimatedUnknown') : formatMessage(t('summary.estimated'), { price }))
      } else if (mode === 'extend') {
        chips.push(formatMessage(t('summary.seconds'), { n: Number.isFinite(seconds) && duration !== '' ? seconds : '—' }))
        chips.push(resolution)
        chips.push(t(audio ? 'summary.audio' : 'summary.muted'))
        chips.push(t(outputMode === 'merged' ? 'extend.mergedTag' : 'extend.clipTag'))
        if (outputMode === 'merged' && sourceVideo && typeof sourceVideo.duration === 'number' && Number.isFinite(seconds) && seconds > 0) {
          chips.push(formatMessage(t('extend.mergeTotal'), { n: Math.round((sourceVideo.duration + seconds) * 10) / 10 }))
        } else if (Number.isFinite(seconds) && seconds > 0) {
          chips.push(formatMessage(t('extend.onlyExtension'), { n: seconds }))
        }
        chips.push(price === null ? t('summary.estimatedUnknown') : formatMessage(t('summary.estimated'), { price }))
      } else {
        chips.push(t('summary.editChip'))
        chips.push(resolution)
        chips.push(t(audio ? 'summary.audio' : 'summary.muted'))
        chips.push(t('summary.editPrice'))
      }
      const summaryNote = mode === 'generate'
        ? (effectiveProvider === 'happywan' ? t('summary.note') : t('summary.experimentalNote'))
        : mode === 'extend'
          ? (price === null ? t('summary.extendNoteUnknown') : formatMessage(t('summary.extendNote'), { price }))
          : t('summary.editNote')
      const submitLabel = t(mode === 'generate' ? 'form.submit' : mode === 'extend' ? 'form.submit.extend' : 'form.submit.edit')

      const form = h('form', { className: 'hwv-card', onSubmit: handleSubmit, noValidate: true, 'aria-label': t('form.title') },
        h('div', { className: 'hwv-card-head' },
          h('h2', { className: 'hwv-card-title' }, t('form.title')),
          h('span', { className: 'hwv-card-mark', 'aria-hidden': 'true' }, h(SparkIcon, { size: 16 })),
        ),
        tabs,
        providerField,
        promptField,
        mode === 'generate' ? imageSection : sourceSection,
        ...extendOptions,
        h('div', { className: 'hwv-controls' },
          modelControl,
          durationControl,
          h('div', { className: 'hwv-control', key: 'resolution' },
            h('label', { className: 'hwv-label', htmlFor: 'hwv-resolution' }, t('form.resolution')),
            h('select', { id: 'hwv-resolution', className: 'hwv-select', value: resolution, onChange: event => setResolution(event.target.value) }, resolutionOptions),
          ),
          ratioControl,
        ),
        mode === 'generate' && effectiveProvider === 'dashscope'
          ? h('div', { className: 'hwv-switch-row' },
            h('div', { className: 'hwv-switch-copy' },
              h('span', { className: 'hwv-switch-title' }, t('provider.autoAudio')),
              h('span', { className: 'hwv-switch-hint' }, t('provider.autoAudioHint')),
            ),
          )
          : h('div', { className: 'hwv-switch-row' },
            h('div', { className: 'hwv-switch-copy' },
              h('span', { className: 'hwv-switch-title', id: 'hwv-audio-label' }, t('form.audio')),
              h('span', { className: 'hwv-switch-hint' }, t('form.audioHint')),
            ),
            h('div', { className: 'hwv-switch-wrap' },
              h('span', { className: 'hwv-switch-state', 'aria-hidden': 'true' }, t(audio ? 'form.audioOn' : 'form.audioOff')),
              h('button', {
                type: 'button',
                className: 'hwv-switch',
                role: 'switch',
                'aria-checked': audio,
                'aria-labelledby': 'hwv-audio-label',
                onClick: () => setAudio(value => !value),
              }, h('span', { className: 'hwv-switch-knob' })),
            ),
          ),
        h('div', { className: 'hwv-summary' }, ...chips.map((label, index) => h('span', { className: 'hwv-chip', key: String(index) }, label))),
        h('p', { className: 'hwv-summary-note' }, summaryNote),
        mode !== 'generate' && server.configured === false ? h('div', { className: 'hwv-banner hwv-banner--error', role: 'alert' }, t('error.notConfiguredHelp')) : null,
        formError ? h('div', { className: 'hwv-banner hwv-banner--error', role: 'alert' }, formError) : null,
        notice && hasActiveJob ? h('div', { className: 'hwv-banner hwv-banner--success', role: 'status' }, notice) : null,
        h('div', { className: 'hwv-actions' },
          h('button', { type: 'submit', className: 'hwv-submit', disabled: !canSubmit },
            submitting ? h('span', { className: 'hwv-spinner', 'aria-hidden': 'true' }) : mode === 'generate' ? h(SparkIcon, { size: 16 }) : mode === 'extend' ? h(ContinueIcon, { size: 16 }) : h(EditIcon, { size: 15 }),
            t(submitting ? 'form.submitting' : submitLabel),
          ),
        ),
      )

      let historyBody
      if (server.loading && jobs.length === 0) {
        historyBody = h('div', { className: 'hwv-loading' }, h('span', { className: 'hwv-loading-spinner', 'aria-hidden': 'true' }), t('history.loading'))
      } else if (jobs.length === 0) {
        historyBody = h('div', { className: 'hwv-empty' },
          h('div', { className: 'hwv-empty-icon', 'aria-hidden': 'true' }, h(FilmIcon, { size: 26 })),
          h('p', { className: 'hwv-empty-title' }, t('history.emptyTitle')),
          h('p', { className: 'hwv-empty-desc' }, t('history.emptyDesc')),
        )
      } else {
        historyBody = h('div', { className: 'hwv-jobs' },
          ...jobs.map((job, index) => h(JobCard, { key: job.taskId || String(index), job, featured: index === 0, t, onRequestDelete: requestDelete, onContinue: continueFromJob })),
        )
      }

      const history = h('section', { className: 'hwv-card', 'aria-label': t('history.title') },
        h('div', { className: 'hwv-history-head' },
          h('h2', { className: 'hwv-card-title' }, t('history.title')),
          h('span', { className: 'hwv-history-count' }, formatMessage(t('history.count'), { n: jobs.length })),
        ),
        stateError ? h('div', { className: 'hwv-banner hwv-banner--warning', role: 'status', style: { marginTop: 0, marginBottom: '12px' } }, stateError) : null,
        historyBody,
      )

      const deleteHasVideo = Boolean(deleteTarget && deleteTarget.status === 'SUCCEEDED' && deleteTarget.videoAvailable)
      const deleteInfoParts = []
      if (deleteTarget) {
        const createdAt = formatTime(deleteTarget.submittedAt)
        if (createdAt) deleteInfoParts.push(createdAt)
        if (deleteTarget.duration !== null && deleteTarget.duration !== undefined && deleteTarget.duration !== -1) deleteInfoParts.push(formatMessage(t('job.seconds'), { n: deleteTarget.duration }))
        if (deleteTarget.resolution) deleteInfoParts.push(deleteTarget.resolution)
      }
      const deleteModal = deleteTarget
        ? h('div', {
          className: 'hwv-modal-mask',
          role: 'presentation',
          onMouseDown: event => { if (event.target === event.currentTarget) closeDelete() },
          onKeyDown: event => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              closeDelete()
            }
          },
        },
        h('div', {
          className: 'hwv-modal',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'hwv-delete-title',
          'aria-describedby': 'hwv-delete-desc',
          'aria-busy': deleteBusy,
        },
        h('div', { className: 'hwv-modal-head' },
          h('h2', { className: 'hwv-modal-title', id: 'hwv-delete-title' }, t(deleteHasVideo ? 'delete.title' : 'delete.titleRecord')),
          h('button', {
            type: 'button',
            className: 'hwv-modal-close',
            onClick: closeDelete,
            disabled: deleteBusy,
            title: t('delete.close'),
            'aria-label': t('delete.close'),
          }, h(CloseIcon, { size: 15 })),
        ),
        h('p', { className: 'hwv-modal-desc', id: 'hwv-delete-desc' }, t(deleteHasVideo ? 'delete.descVideo' : 'delete.descRecord')),
        deleteTarget.prompt ? h('p', { className: 'hwv-modal-prompt' }, deleteTarget.prompt) : null,
        deleteInfoParts.length > 0 ? h('div', { className: 'hwv-modal-info' }, deleteInfoParts.join(' · ')) : null,
        deleteError ? h('div', { className: 'hwv-banner hwv-banner--error', role: 'alert', style: { marginTop: 0 } }, deleteError) : null,
        h('div', { className: 'hwv-modal-actions' },
          h('button', { type: 'button', className: 'hwv-modal-btn', onClick: closeDelete, disabled: deleteBusy, autoFocus: true }, t('delete.cancel')),
          h('button', { type: 'button', className: 'hwv-modal-btn hwv-modal-btn--danger', onClick: confirmDelete, disabled: deleteBusy },
            deleteBusy ? h('span', { className: 'hwv-spinner', 'aria-hidden': 'true' }) : h(TrashIcon, { size: 15 }),
            t(deleteBusy ? 'delete.pending' : 'delete.confirm'),
          ),
        ),
        ))
        : null

      const draggingVideo = dragKind === 'video'
      const draggingImage = dragKind === 'image'
      let dropTitleKey
      let dropHintKey
      let dropIcon
      if (mode === 'generate') {
        if (draggingVideo) {
          dropTitleKey = 'drop.titleVideoAuto'
          dropHintKey = 'drop.hintVideoAuto'
          dropIcon = h(FilmIcon, { size: 28 })
        } else if (draggingImage && effectiveProvider === 'dashscope') {
          dropTitleKey = 'drop.titleTextOnly'
          dropHintKey = 'drop.hintTextOnly'
          dropIcon = h(ImageIcon, { size: 28 })
        } else {
          dropTitleKey = image ? 'drop.titleReplace' : 'drop.title'
          dropHintKey = 'drop.hint'
          dropIcon = h(UploadIcon, { size: 28 })
        }
      } else if (draggingImage) {
        dropTitleKey = 'drop.titleWrongType'
        dropHintKey = 'drop.hintVideo'
        dropIcon = h(ImageIcon, { size: 28 })
      } else {
        dropTitleKey = sourceVideo ? 'drop.titleVideoReplace' : 'drop.titleVideo'
        dropHintKey = 'drop.hintVideo'
        dropIcon = h(FilmIcon, { size: 28 })
      }
      const dropOverlay = dragActive
        ? h('div', { className: 'hwv-drop-overlay', 'aria-hidden': 'true' },
          h('div', { className: 'hwv-drop-card' },
            h('div', { className: 'hwv-drop-icon' }, dropIcon),
            h('div', { className: 'hwv-drop-title' }, t(dropTitleKey)),
            h('div', { className: 'hwv-drop-hint' }, t(dropHintKey)),
          ),
        )
        : null

      return h('div', {
        className: `hwv-root${dragActive ? ' hwv-root--drag' : ''}`,
        ref: rootRef,
        onDragEnter,
        onDragOver,
        onDragLeave,
        onDrop,
      },
        h('style', null, STYLE),
        h('input', {
          ref: fileInputRef,
          id: 'hwv-file-input',
          type: 'file',
          accept: mode === 'generate' ? ACCEPTED_IMAGE_MIME.join(',') : '.mp4,.mov,video/mp4,video/quicktime',
          onChange: onFileChange,
          style: { display: 'none' },
          tabIndex: -1,
          'aria-hidden': 'true',
        }),
        h('div', { className: 'hwv-shell' },
          h('header', { className: 'hwv-header' },
            h('div', { className: 'hwv-brand' },
              h('div', { className: 'hwv-logo' }, h(FilmIcon, { size: 25 })),
              h('div', null,
                h('h1', { className: 'hwv-title' }, t('header.title')),
                h('p', { className: 'hwv-subtitle' }, t('header.subtitle')),
              ),
            ),
            h('div', { className: `hwv-pill${statusPillClass}`, role: 'status' },
              h('span', { className: 'hwv-pill-dot', 'aria-hidden': 'true' }),
              statusPillText,
            ),
          ),
          h('div', { className: 'hwv-grid' }, form, history),
        ),
        dropOverlay,
        deleteModal,
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'happywan-video: locale dictionaries')
        const t = ctx.locale.bind(NS)
        function PanelIcon({ size = 18 }) {
          return h(FilmIcon, { size })
        }
        function VideoStudioWithLocale(props) {
          return h(VideoStudio, { ...props, t })
        }
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, VideoStudioWithLocale))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 11,
          locale: NS,
          label: () => t('panel.title'),
        }, PanelIcon))
      },
    }
  },
})
