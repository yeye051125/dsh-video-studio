// @local/dsh-happywan-video — Host half.
// Calls the Ant Digital MaaS native asynchronous HappyWan video API on behalf
// of the authenticated Web/Desktop UI. Supports text/image generation,
// backward video extension (merged into the original or kept as a new clip),
// video editing, persistent job state, local ffmpeg concatenation, and
// deletion of a job's own artifacts. Secrets never leave the Host.

import { execFile } from 'node:child_process'
import { createReadStream, createWriteStream, existsSync, readFileSync } from 'node:fs'
import { promises as fs } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { homedir } from 'node:os'
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const JOBS_DIR = join(ROOT, 'jobs')
const OUTPUTS_DIR = join(ROOT, 'outputs')
const PARTS_DIR = join(OUTPUTS_DIR, '.parts')
const INPUTS_DIR = join(ROOT, 'inputs')
const BUNDLED_BIN_DIR = join(HERE, 'bin', 'win32-x64')
const DEFAULT_BASE = 'https://maas-api.antdigital.com'
const ARK_DEFAULT_BASE = 'https://ark.cn-beijing.volces.com/api/v3'
const DASHSCOPE_DEFAULT_BASE = 'https://dashscope.aliyuncs.com'
const PROVIDER_CONFIG = {
  happywan: { label: 'HappyWan', keyRef: 'HAPPYWAN_API_KEY', baseEnv: 'HAPPYWAN_BASE_URL', defaultBase: DEFAULT_BASE, experimental: false },
  ark: { label: '火山方舟 Seedance', keyRef: 'ARK_API_KEY', baseEnv: 'ARK_BASE_URL', defaultBase: ARK_DEFAULT_BASE, experimental: true },
  dashscope: { label: '阿里云百炼 通义万相', keyRef: 'DASHSCOPE_API_KEY', baseEnv: 'DASHSCOPE_BASE_URL', defaultBase: DASHSCOPE_DEFAULT_BASE, experimental: true },
}
// Model IDs documented in the official Dec-2026 Create Video Generation Task API.
const ARK_MODELS = {
  'doubao-seedance-2-0-260128': { minDuration: 4, maxDuration: 15, resolutions: ['480P', '720P', '1080P'] },
  'doubao-seedance-2-5-260628': { minDuration: 4, maxDuration: 30, resolutions: ['480P', '720P', '1080P'] },
}
const DASHSCOPE_MODELS = ['wan2.7-t2v']
const ARK_RATIOS = ['adaptive', '16:9', '4:3', '1:1', '3:4', '9:16', '21:9']
const DASHSCOPE_RATIOS = ['16:9', '9:16', '1:1', '4:3', '3:4']
const POLL_MS = 10_000
const FIRST_POLL_MS = 1_200
const TASK_ID = /^[A-Za-z0-9_-]{8,128}$/
const ACTIVE = new Set(['PENDING', 'RUNNING', 'DOWNLOADING', 'MERGING'])
const TERMINAL = new Set(['SUCCEEDED', 'FAILED', 'CANCELED', 'UNKNOWN'])
const MAX_INLINE_VIDEO_BYTES = 64 * 1024 * 1024
const MAX_INLINE_IMAGE_BYTES = 30 * 1024 * 1024
const MAX_REMOTE_VIDEO_BYTES = 200 * 1024 * 1024

const FFMPEG = pickExecutable(process.env.HAPPYWAN_FFMPEG, [
  join(BUNDLED_BIN_DIR, 'ffmpeg.exe'),
  'ffmpeg',
])
const FFPROBE = pickExecutable(process.env.HAPPYWAN_FFPROBE, [
  join(BUNDLED_BIN_DIR, 'ffprobe.exe'),
  'ffprobe',
])

export const inject = ['connection']

function pickExecutable(explicit, candidates) {
  for (const candidate of [explicit, ...candidates]) {
    if (!candidate) continue
    if (!/[\\/]/.test(candidate) || existsSync(candidate)) return candidate
  }
  return undefined
}

function json(status, value) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}

function userError(message, code = 'bad_request', httpStatus = 400) {
  const error = new Error(message)
  error.code = code
  error.httpStatus = httpStatus
  return error
}

function providerOf(value) {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PROVIDER_CONFIG, value) ? value : 'happywan'
}

function getBase(provider = 'happywan') {
  const id = providerOf(provider)
  const cfg = PROVIDER_CONFIG[id]
  const raw = String(process.env[cfg.baseEnv] || cfg.defaultBase).replace(/\/+$/, '')
  return id === 'happywan' ? raw.replace(/\/v1$/, '') : raw
}

function credentialFile() {
  return join(process.env.DSH_HOME || join(homedir(), '.dsh'), '.credentials.yaml')
}

function readCredentialRef(name) {
  const lines = readFileSync(credentialFile(), 'utf8').split(/\r?\n/)
  let inRefs = false
  for (const line of lines) {
    if (/^refs:\s*$/.test(line)) {
      inRefs = true
      continue
    }
    if (!inRefs) continue
    if (/^\S/.test(line)) break
    const match = line.match(/^\s+([A-Za-z0-9_.-]+):\s*(.*)$/)
    if (!match || match[1] !== name) continue
    let value = match[2].trim()
    if (value.startsWith('"') && value.endsWith('"')) value = JSON.parse(value)
    else if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1).replace(/''/g, "'")
    return value
  }
  return undefined
}

function getApiKey(provider = 'happywan') {
  const id = providerOf(provider)
  const cfg = PROVIDER_CONFIG[id]
  let fromFile
  try {
    fromFile = readCredentialRef(cfg.keyRef)
  } catch {
    fromFile = undefined
  }
  const key = process.env[cfg.keyRef] || fromFile
  if (!key) throw userError(`尚未配置 ${cfg.keyRef}。请先在 DSH 凭据中保存${cfg.label}的密钥；它和其它平台的 Key 不能混用。`, 'not-configured', 503)
  return key
}

function hasApiKey(provider) {
  try {
    getApiKey(provider)
    return true
  } catch {
    return false
  }
}

async function gateway(provider, path, { method = 'GET', body, headers = {}, timeoutMs = 180_000 } = {}) {
  const id = providerOf(provider)
  const cfg = PROVIDER_CONFIG[id]
  const key = getApiKey(id)
  let response
  try {
    response = await fetch(getBase(id) + path, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      ...(body === undefined ? {} : { body }),
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch {
    throw userError(`无法连接${cfg.label}服务，请检查网络、地区或网关配置后重试。`, 'network', 502)
  }
  const text = await response.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw userError(`${cfg.label}返回了无法解析的内容（HTTP ${response.status}）。`, 'bad-upstream', 502)
  }
  const failed = !response.ok
    || (data && typeof data === 'object' && data.code && data.output === undefined && data.error === undefined && data.id === undefined)
  if (failed) {
    const info = data.error && typeof data.error === 'object' ? data.error : data
    const rawMessage = String(info.message || `HTTP ${response.status}`)
    let message = rawMessage
    if (response.status === 429) message = '请求过于频繁（触发了 RPM 限流），请等约 1 分钟后重试。'
    else if (response.status === 401 || response.status === 403) message = `${cfg.label}鉴权失败，请检查 ${cfg.keyRef} 是否有效、是否属于正确平台与地区，以及是否已开通对应视频模型和额度。`
    else if (response.status === 413) message = '提交的内容过大，视频超出了网关的请求体积限制。'
    const error = new Error(message)
    error.code = info.code || info.type || 'gateway-error'
    error.gatewayStatus = response.status
    error.gatewayMessage = rawMessage
    error.requestId = data.request_id || info.request_id || info.requestId
    error.httpStatus = response.status === 429 ? 429 : response.status === 413 ? 413 : 502
    throw error
  }
  return data
}

function parseBoolean(value, fallback) {
  if (value === undefined) return fallback
  if (value === true || value === 'true') return true
  if (value === false || value === 'false') return false
  throw userError('开关参数取值无效。')
}

// ---------------------------------------------------------------------------
// Local media helpers (ffprobe / ffmpeg)
// ---------------------------------------------------------------------------

function formatProcessError(error) {
  const raw = String(error?.stderr || error?.message || error || '').replace(/\s+/g, ' ').trim()
  return raw.length > 600 ? raw.slice(-600) : raw
}

async function probeMedia(path) {
  if (!FFPROBE) throw new Error('本机没有找到 ffprobe，无法读取视频信息')
  let stdout
  try {
    ;({ stdout } = await execFileAsync(FFPROBE, [
      '-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', path,
    ], { windowsHide: true, timeout: 30_000, maxBuffer: 16 * 1024 * 1024, encoding: 'utf8' }))
  } catch (error) {
    throw new Error(`无法读取视频信息：${formatProcessError(error)}`)
  }
  let parsed
  try {
    parsed = JSON.parse(stdout)
  } catch {
    throw new Error('无法解析 ffprobe 的输出')
  }
  const streams = Array.isArray(parsed.streams) ? parsed.streams : []
  const video = streams.find(stream => stream.codec_type === 'video' && stream.disposition?.attached_pic !== 1)
  if (!video) throw new Error('文件中没有可用的视频轨道')
  const audio = streams.find(stream => stream.codec_type === 'audio')
  const duration = Number(video.duration || parsed.format?.duration || 0)
  const rawFps = String(video.avg_frame_rate || video.r_frame_rate || '')
  const [fpsNum, fpsDen] = rawFps.split('/').map(Number)
  const fps = Number.isFinite(fpsNum) && Number.isFinite(fpsDen) && fpsDen > 0 ? fpsNum / fpsDen : 24
  return {
    duration: Number.isFinite(duration) && duration > 0 ? duration : 0,
    width: Number(video.width) || 0,
    height: Number(video.height) || 0,
    fps: fps > 0 ? fps : 24,
    videoCodec: String(video.codec_name || ''),
    hasAudio: Boolean(audio),
    audioCodec: String(audio?.codec_name || ''),
    formatName: String(parsed.format?.format_name || ''),
    bytes: Number(parsed.format?.size || 0),
  }
}

async function runFFmpeg(args, timeoutMs = 15 * 60_000) {
  if (!FFMPEG) throw new Error('本机没有找到 ffmpeg，无法合并视频')
  try {
    await execFileAsync(FFMPEG, args, { windowsHide: true, timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, encoding: 'utf8' })
  } catch (error) {
    throw new Error(formatProcessError(error) || 'ffmpeg 执行失败')
  }
}

async function inspectSourceVideo(path, label = '这个视频') {
  const info = await fs.stat(path).catch(() => undefined)
  if (info === undefined || !info.isFile()) throw userError(`${label}文件不存在。`, 'video-missing')
  if (info.size === 0) throw userError(`${label}是空文件。`, 'video-empty')
  const ext = extname(path).toLowerCase()
  if (!['.mp4', '.mov'].includes(ext)) throw userError(`${label}格式不受支持，请使用 MP4 或 MOV。`, 'video-type')
  let probe
  try {
    probe = await probeMedia(path)
  } catch {
    throw userError(`${label}无法被识别为有效视频，请确认文件没有损坏。`, 'video-invalid')
  }
  if (probe.duration < 1.9 || probe.duration > 45.5) {
    throw userError(`${label}时长需要在 2–45 秒之间（当前约 ${probe.duration.toFixed(1)} 秒）。`, 'video-duration')
  }
  if (probe.width < 240 || probe.height < 240 || probe.width > 4096 || probe.height > 4096) {
    throw userError(`${label}分辨率超出支持范围（单边 240–4096 像素）。`, 'video-dimensions')
  }
  return { ...probe, bytes: info.size, ext, mime: ext === '.mov' ? 'video/quicktime' : 'video/mp4' }
}

function safeFileName(name) {
  const base = basename(String(name || 'video')).replace(/[\u0000-\u001f<>:"/\\|?*]+/g, '_').trim()
  return base.slice(0, 120) || 'video'
}

function storedSource(source) {
  return {
    kind: source.kind,
    ...(source.taskId ? { taskId: source.taskId } : {}),
    path: source.path,
    name: source.name,
    bytes: source.bytes,
    mime: source.mime,
    owned: source.owned,
    duration: source.duration,
    width: source.width,
    height: source.height,
    ...(source.originalUrl ? { originalUrl: source.originalUrl } : {}),
  }
}

async function prepareSourceVideo(body) {
  const kind = body.sourceKind === 'history' ? 'history' : body.sourceKind === 'url' ? 'url' : body.sourceKind === 'upload' ? 'upload' : undefined
  if (kind === 'history') {
    const sourceTaskId = typeof body.sourceTaskId === 'string' ? body.sourceTaskId : ''
    if (!TASK_ID.test(sourceTaskId)) throw userError('请选择一条有效的历史视频。', 'source-invalid')
    let sourceJob
    try {
      sourceJob = await readJob(sourceTaskId)
    } catch {
      throw userError('选择的源视频记录已经不存在，请重新选择。', 'source-missing')
    }
    if (sourceJob.status !== 'SUCCEEDED' || typeof sourceJob.output !== 'string') throw userError('选择的源视频尚未生成完成或已被删除。', 'source-unavailable')
    const path = resolve(sourceJob.output)
    if (!insideOutputs(path)) throw userError('源视频不在应用的输出目录中，无法用于续写。', 'source-outside')
    const video = await inspectSourceVideo(path, '源视频')
    if (video.bytes > MAX_INLINE_VIDEO_BYTES) throw userError('这个历史视频超过 64 MB，无法直接内嵌用于续写或编辑；请先压缩或裁剪，再上传到新的任务。', 'video-too-large')
    return {
      kind: 'history', taskId: sourceTaskId, path, name: safeFileName(sourceJob.request?.input?.prompt ? `历史视频-${sourceTaskId.slice(0, 8)}.mp4` : `${sourceTaskId.slice(0, 8)}.mp4`),
      mime: video.mime, bytes: video.bytes, owned: false, duration: video.duration, width: video.width, height: video.height,
      providerUrl: `data:${video.mime};base64,${(await fs.readFile(path)).toString('base64')}`,
    }
  }
  if (kind === 'upload') {
    const dataUrl = typeof body.videoDataUrl === 'string' ? body.videoDataUrl : ''
    const match = /^data:(video\/(?:mp4|quicktime));base64,([A-Za-z0-9+/=\r\n]+)$/.exec(dataUrl)
    if (!match) throw userError('请上传 MP4 或 MOV 格式的视频文件。', 'video-type')
    const bytes = Buffer.from(match[2], 'base64')
    if (bytes.length === 0) throw userError('上传的视频是空文件。', 'video-empty')
    if (bytes.length > MAX_INLINE_VIDEO_BYTES) throw userError('本地直传的视频不能超过 60 MB，请先压缩或裁剪后再上传。', 'video-too-large')
    const ext = match[1] === 'video/quicktime' ? '.mov' : '.mp4'
    await fs.mkdir(INPUTS_DIR, { recursive: true })
    const path = join(INPUTS_DIR, `${randomUUID()}-source${ext}`)
    await fs.writeFile(path, bytes)
    try {
      const video = await inspectSourceVideo(path, '源视频')
      return {
        kind: 'upload', path, name: safeFileName(body.videoName || `uploaded${ext}`), mime: video.mime, bytes: video.bytes, owned: true,
        duration: video.duration, width: video.width, height: video.height,
        providerUrl: `data:${video.mime};base64,${bytes.toString('base64')}`,
      }
    } catch (error) {
      await fs.rm(path, { force: true }).catch(() => {})
      throw error
    }
  }
  if (kind === 'url') {
    const sourceUrl = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : ''
    let parsedUrl
    try {
      parsedUrl = new URL(sourceUrl)
    } catch {
      throw userError('请输入有效的 http(s) 视频链接。', 'source-url-invalid')
    }
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw userError('视频链接只支持 HTTP 或 HTTPS。', 'source-url-invalid')
    let response
    try {
      response = await fetch(parsedUrl, { signal: AbortSignal.timeout(30 * 60_000) })
    } catch {
      throw userError('无法下载这个视频链接，请确认地址可以从公网访问。', 'source-download-failed')
    }
    if (!response.ok || response.body === null) throw userError(`下载视频失败（HTTP ${response.status}），请确认链接可公开访问。`, 'source-download-failed')
    const declared = Number(response.headers.get('content-length') || 0)
    if (declared > MAX_REMOTE_VIDEO_BYTES) throw userError('远程视频不能超过 200 MB。', 'video-too-large')
    const urlExt = extname(parsedUrl.pathname).toLowerCase() === '.mov' ? '.mov' : '.mp4'
    await fs.mkdir(INPUTS_DIR, { recursive: true })
    const path = join(INPUTS_DIR, `${randomUUID()}-remote${urlExt}`)
    const temp = `${path}.downloading`
    try {
      await pipeline(Readable.fromWeb(response.body), createWriteStream(temp))
      const info = await fs.stat(temp)
      if (info.size > MAX_REMOTE_VIDEO_BYTES) throw userError('远程视频不能超过 200 MB。', 'video-too-large')
      await fs.rename(temp, path)
      const video = await inspectSourceVideo(path, '远程视频')
      return {
        kind: 'url', originalUrl: parsedUrl.href, path, name: safeFileName(decodeURIComponent(basename(parsedUrl.pathname)) || `remote${urlExt}`),
        mime: video.mime, bytes: video.bytes, owned: true, duration: video.duration, width: video.width, height: video.height,
        providerUrl: parsedUrl.href,
      }
    } catch (error) {
      await fs.rm(temp, { force: true }).catch(() => {})
      await fs.rm(path, { force: true }).catch(() => {})
      if (error?.httpStatus) throw error
      throw userError('远程视频无法读取，或时长/分辨率超出 HappyWan 的限制。', 'source-invalid')
    }
  }
  throw userError('请先选择一个源视频（上传本地视频、选择历史成片或填写视频 URL）。', 'source-required')
}

// ---------------------------------------------------------------------------
// Request validation and job persistence
// ---------------------------------------------------------------------------

function readImagePayload(body) {
  const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : ''
  const role = body.imageRole === 'first_frame' ? 'first_frame' : body.imageRole === 'last_frame' ? 'last_frame' : 'reference_image'
  if (!imageDataUrl) return null
  const match = /^data:image\/(jpeg|jpg|png|webp|gif|bmp);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(imageDataUrl)
  if (!match) throw userError('图片格式不受支持，请使用 JPG、PNG、WebP、GIF 或 BMP。', 'image-type')
  const approximateBytes = Math.floor(match[2].length * 3 / 4)
  if (approximateBytes > MAX_INLINE_IMAGE_BYTES) throw userError('图片不能超过 30 MB。', 'image-size')
  return { imageDataUrl, role, mime: `image/${match[1] === 'jpg' ? 'jpeg' : match[1]}` }
}

function buildArkRequest(body, prompt) {
  const model = body.model === undefined ? 'doubao-seedance-2-0-260128' : String(body.model)
  const spec = ARK_MODELS[model]
  if (!spec) throw userError('不支持的火山方舟 Seedance 模型。当前仅按官方文档适配 doubao-seedance-2-0-260128、doubao-seedance-2-5-260628。', 'model-invalid')
  const duration = Number(body.duration)
  if (!Number.isInteger(duration) || duration < spec.minDuration || duration > spec.maxDuration) {
    throw userError(`当前 Seedance 模型时长必须是 ${spec.minDuration} 到 ${spec.maxDuration} 之间的整数秒。`, 'duration-invalid')
  }
  const resolution = String(body.resolution || '720P').toUpperCase()
  if (!spec.resolutions.includes(resolution)) throw userError('当前 Seedance 模型不支持这个清晰度档位。', 'resolution-invalid')
  const ratio = String(body.ratio || 'adaptive')
  if (!ARK_RATIOS.includes(ratio)) throw userError('Seedance 不支持这个画幅比例。', 'ratio-invalid')
  const audio = parseBoolean(body.audio, true)
  const image = readImagePayload(body)
  if (image?.role === 'last_frame') throw userError('火山方舟的尾帧需要与首帧成对使用；当前单图模式请改选“首帧”或“参考图”。', 'image-role')
  if (!prompt && !image) throw userError('请填写提示词或上传一张图片。', 'input-required')
  if (image?.role === 'first_frame' && ratio !== 'adaptive') throw userError('Seedance 首帧生视频请将画幅比例设为“自适应”。', 'ratio-invalid')
  if (image?.mime === 'image/gif' || image?.mime === 'image/bmp') {
    // Both formats are accepted by Ark, but converting them to the declared MIME keeps the data URI valid.
  }
  const content = []
  if (image) content.push({ type: 'image_url', image_url: { url: image.imageDataUrl }, role: image.role === 'first_frame' ? 'first_frame' : 'reference_image' })
  if (prompt) content.push({ type: 'text', text: prompt })
  const apiRequest = {
    model,
    content,
    resolution: resolution.toLowerCase(),
    ratio,
    duration,
    generate_audio: audio,
    watermark: false,
  }
  const storedRequest = {
    provider: 'ark',
    model,
    input: {
      ...(prompt ? { prompt } : {}),
      ...(image ? { media: [{ type: image.role, url: `[embedded ${image.mime} data]` }] } : {}),
    },
    parameters: { reference_task_type: 'seedance', resolution, ratio, duration, audio, output_format: 'mp4', watermark: false, experimental: true },
  }
  return { apiRequest, storedRequest, extra: { provider: 'ark', experimental: true, operation: 'generate', outputMode: 'single' } }
}

function buildDashscopeRequest(body, prompt) {
  const model = body.model === undefined ? 'wan2.7-t2v' : String(body.model)
  if (!DASHSCOPE_MODELS.includes(model)) throw userError('不支持的百炼 Wan 模型。当前仅适配官方文档的 wan2.7-t2v。', 'model-invalid')
  if (typeof body.imageDataUrl === 'string' && body.imageDataUrl.length > 0) throw userError('当前百炼 Wan 适配仅支持 wan2.7-t2v 文生视频，不接受图片；请切换到 HappyWan 或 Seedance，或移除图片。', 'image-unsupported')
  if (!prompt) throw userError('通义万相 Wan2.7 当前适配仅支持文生视频，请填写提示词。', 'input-required')
  if (prompt.length > 5000) throw userError('wan2.7-t2v 提示词不能超过 5000 个字符。', 'prompt-too-long')
  const duration = Number(body.duration)
  if (!Number.isInteger(duration) || duration < 2 || duration > 15) throw userError('通义万相 Wan2.7 时长必须是 2 到 15 之间的整数秒。', 'duration-invalid')
  const resolution = String(body.resolution || '720P').toUpperCase()
  if (!['720P', '1080P'].includes(resolution)) throw userError('通义万相 Wan2.7 仅支持 720P 或 1080P。', 'resolution-invalid')
  const ratio = String(body.ratio || '16:9')
  if (!DASHSCOPE_RATIOS.includes(ratio)) throw userError('通义万相 Wan2.7 不支持这个画幅比例。', 'ratio-invalid')
  const apiRequest = {
    model,
    input: { prompt },
    parameters: { resolution, ratio, duration, prompt_extend: false, watermark: false },
  }
  const storedRequest = {
    provider: 'dashscope',
    model,
    input: { prompt },
    parameters: { reference_task_type: 'wan-text', resolution, ratio, duration, audio: true, output_format: 'mp4', watermark: false, experimental: true },
  }
  return { apiRequest, storedRequest, extra: { provider: 'dashscope', experimental: true, operation: 'generate', outputMode: 'single' } }
}

async function buildRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw userError('请求格式错误。')
  const mode = ['generate', 'extend', 'edit'].includes(body.mode) ? body.mode : 'generate'
  if (body.provider !== undefined && typeof body.provider !== 'string') throw userError('视频平台参数无效。', 'provider-invalid')
  if (body.provider !== undefined && !Object.prototype.hasOwnProperty.call(PROVIDER_CONFIG, body.provider)) throw userError('不支持的视频平台。', 'provider-invalid')
  const provider = providerOf(body.provider)
  if (mode !== 'generate' && provider !== 'happywan') throw userError('续写和视频编辑目前仅支持 HappyWan（已实测）；其它平台当前只适配文/图生成。', 'provider-unsupported-mode')
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  if (prompt.length > 25_000) throw userError('提示词不能超过 25,000 个字符。')
  if (mode === 'generate' && provider === 'ark') return buildArkRequest(body, prompt)
  if (mode === 'generate' && provider === 'dashscope') return buildDashscopeRequest(body, prompt)

  const model = body.model === undefined ? 'happywan-prime' : String(body.model)
  if (!['happywan-prime', 'happywan'].includes(model)) throw userError('不支持的视频模型。')
  const resolution = String(body.resolution || '720P').toUpperCase()
  if (!['480P', '720P', '1080P', '4K'].includes(resolution)) throw userError('不支持的清晰度档位。')
  if (resolution === '4K' && model !== 'happywan-prime') throw userError('4K 清晰度仅支持 HappyWan-Prime 优速版。')
  const audio = parseBoolean(body.audio, true)
  const baseParams = { resolution, audio, output_format: 'mp4', watermark: false }

  if (mode === 'extend' || mode === 'edit') {
    const source = await prepareSourceVideo(body)
    if (mode === 'extend') {
      const duration = Number(body.duration)
      if (!Number.isInteger(duration) || duration < 2 || duration > 45) throw userError('续写时长必须是 2 到 45 之间的整数秒。', 'duration-invalid')
      const outputMode = body.outputMode === 'clip' ? 'clip' : 'merged'
      if (outputMode === 'merged' && (!FFMPEG || !FFPROBE)) {
        throw userError('本机缺少 ffmpeg 或 ffprobe，无法自动合并，已取消提交，不会产生费用。请改选“后续视频单独保存”，或配置好工具后再试。', 'merge-tools-missing', 503)
      }
      const continuity = `从@视频1 的结尾向后延长 ${duration} 秒，保持人物、服装、场景、动作趋势、镜头运动和声音自然连贯。`
      if (prompt.length > 24_000) throw userError('续写描述过长，请精简到 24,000 个字符以内。')
      const finalPrompt = prompt ? `${continuity}\n续写内容：${prompt}` : continuity
      const apiRequest = {
        model,
        input: { prompt: finalPrompt, media: [{ type: 'reference_video', url: source.providerUrl }] },
        parameters: { reference_task_type: 'extend', resolution, ratio: 'adaptive', duration, audio, output_format: 'mp4', watermark: false },
      }
      return {
        apiRequest,
        storedRequest: summarizeRequest(apiRequest),
        extra: { provider: 'happywan', experimental: false, operation: 'extend', outputMode, direction: 'backward', sourceVideo: storedSource(source), continuationPrompt: prompt },
      }
    }
    if (!prompt) throw userError('请填写视频编辑指令，例如要修改的内容、风格或声音。', 'prompt-required')
    const apiRequest = {
      model,
      input: { prompt, media: [{ type: 'reference_video', url: source.providerUrl }] },
      parameters: { reference_task_type: 'edit', resolution, ratio: 'adaptive', duration: -1, audio, output_format: 'mp4', watermark: false },
    }
    return {
      apiRequest,
      storedRequest: summarizeRequest(apiRequest),
      extra: { provider: 'happywan', experimental: false, operation: 'edit', outputMode: 'single', sourceVideo: storedSource(source) },
    }
  }

  // HappyWan verified text / reference-image / first-frame / last-frame generation.
  const imageDataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : ''
  if (!prompt && !imageDataUrl) throw userError('请填写提示词或上传一张参考图片。', 'input-required')
  const duration = Number(body.duration)
  if (!Number.isInteger(duration) || duration < 2 || duration > 45) throw userError('时长必须是 2 到 45 之间的整数秒。', 'duration-invalid')
  const ratio = String(body.ratio || 'adaptive')
  if (!['adaptive', '21:9', '16:9', '4:3', '1:1', '3:4', '9:16', 'UHD', 'DCI'].includes(ratio)) throw userError('不支持的画幅比例。', 'ratio-invalid')
  const image = readImagePayload(body)
  const role = image?.role || 'reference_image'
  if (image && role !== 'reference_image' && ratio !== 'adaptive') throw userError('首帧/尾帧模式请将画幅比例设为“自适应”。', 'ratio-invalid')
  const input = {}
  if (prompt) input.prompt = prompt
  if (image) input.media = [{ type: role, url: image.imageDataUrl }]
  const parameters = { ...baseParams, reference_task_type: image && role === 'reference_image' ? 'reference' : 'auto', ratio, duration }
  const apiRequest = { model, input, parameters }
  return {
    apiRequest,
    storedRequest: summarizeRequest(apiRequest),
    extra: { provider: 'happywan', experimental: false, operation: 'generate', outputMode: 'single' },
  }
}

function summarizeRequest(request) {
  return {
    ...request,
    input: {
      ...request.input,
      ...(request.input.media ? {
        media: request.input.media.map(item => ({
          type: item.type,
          url: item.url.startsWith('data:')
            ? `[embedded ${item.url.slice(5, item.url.indexOf(';'))} data]`
            : item.url,
        })),
      } : {}),
    },
  }
}

function jobPath(taskId) {
  if (!TASK_ID.test(taskId)) throw userError('任务 ID 无效。')
  return join(JOBS_DIR, `${taskId}.json`)
}

async function readJob(taskId) {
  return JSON.parse(await fs.readFile(jobPath(taskId), 'utf8'))
}

async function writeJob(job) {
  await fs.mkdir(JOBS_DIR, { recursive: true })
  const file = jobPath(job.taskId)
  const temp = `${file}.${process.pid}.tmp`
  await fs.writeFile(temp, JSON.stringify(job, null, 2) + '\n', 'utf8')
  await fs.rename(temp, file)
}

async function updateJob(taskId, patch) {
  let job
  try {
    job = await readJob(taskId)
  } catch {
    return undefined
  }
  let changed = false
  for (const [key, value] of Object.entries(patch)) {
    if (JSON.stringify(job[key]) !== JSON.stringify(value)) {
      job[key] = value
      changed = true
    }
  }
  if (changed) await writeJob(job)
  return job
}

function insideDirectory(directory, path) {
  const rel = relative(directory, path)
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

function insideOutputs(path) {
  return insideDirectory(OUTPUTS_DIR, path)
}

function insideInputs(path) {
  return insideDirectory(INPUTS_DIR, path)
}

async function fileInfo(path) {
  try {
    const info = await fs.stat(path)
    return info.isFile() ? info : undefined
  } catch {
    return undefined
  }
}

function operationOf(job) {
  if (['generate', 'extend', 'edit'].includes(job.operation)) return job.operation
  const type = job.request?.parameters?.reference_task_type
  if (type === 'extend') return 'extend'
  if (type === 'edit') return 'edit'
  return 'generate'
}

async function publicJob(job) {
  const parameters = job.request?.parameters || {}
  const output = typeof job.output === 'string' ? resolve(job.output) : undefined
  let videoAvailable = false
  let bytes = 0
  if (job.status === 'SUCCEEDED' && output !== undefined && insideOutputs(output)) {
    const info = await fileInfo(output)
    if (info !== undefined && info.size > 1024) {
      videoAvailable = true
      bytes = info.size
    }
  }
  const operation = operationOf(job)
  const outputMode = job.outputMode || 'single'
  const provider = providerOf(job.provider)
  const experimental = Boolean(job.experimental || PROVIDER_CONFIG[provider].experimental)
  const usageDuration = Number(job.usage?.output_video_duration)
  const mergedDuration = Number(job.merge?.mergedDuration)
  const resultDuration = operation === 'extend' && outputMode === 'merged' && Number.isFinite(mergedDuration) && mergedDuration > 0
    ? mergedDuration
    : Number.isFinite(usageDuration) && usageDuration > 0
      ? usageDuration
      : Number.isFinite(mergedDuration) && mergedDuration > 0 ? mergedDuration : null
  return {
    taskId: job.taskId,
    status: job.status || 'UNKNOWN',
    submittedAt: job.submittedAt || null,
    finishedAt: job.finishedAt || null,
    model: job.request?.model || '',
    provider,
    experimental,
    duration: parameters.duration ?? null,
    resolution: parameters.resolution || '',
    ratio: parameters.ratio || '',
    audio: parameters.audio !== false,
    outputFormat: parameters.output_format || 'mp4',
    prompt: job.request?.input?.prompt || '',
    hasReference: Array.isArray(job.request?.input?.media) && job.request.input.media.length > 0,
    operation,
    outputMode,
    sourceVideo: job.sourceVideo ? { kind: job.sourceVideo.kind, name: job.sourceVideo.name, bytes: job.sourceVideo.bytes, taskId: job.sourceVideo.taskId || null, duration: job.sourceVideo.duration || null } : null,
    resultDuration,
    merge: job.merge ? { method: job.merge.method, mergedDuration: job.merge.mergedDuration, originalDuration: job.merge.originalDuration, continuationDuration: job.merge.continuationDuration } : null,
    source: job.source || 'cli',
    error: job.failure?.message || job.failure?.code || job.error || null,
    videoAvailable,
    bytes,
    videoUrl: videoAvailable ? `api/happywan-video.video?taskId=${encodeURIComponent(job.taskId)}` : null,
  }
}

async function listJobs() {
  let names
  try {
    names = await fs.readdir(JOBS_DIR)
  } catch (error) {
    if (error?.code === 'ENOENT') return []
    throw error
  }
  const jobs = []
  for (const name of names) {
    if (!name.endsWith('.json') || !TASK_ID.test(name.slice(0, -5))) continue
    try {
      jobs.push(JSON.parse(await fs.readFile(join(JOBS_DIR, name), 'utf8')))
    } catch {
      // A partial record from another process is skipped until its next write.
    }
  }
  return jobs
}

// ---------------------------------------------------------------------------
// Local video continuation merging
// ---------------------------------------------------------------------------

function parseRatio(value, fallback = 24) {
  const [a, b] = String(value || '').split('/').map(Number)
  if (Number.isFinite(a) && Number.isFinite(b) && b > 0) return a / b
  const numeric = Number(value)
  return Number.isFinite(numeric) && numeric > 0 ? numeric : fallback
}

function formatFps(value) {
  return String(Math.round(value * 1000) / 1000)
}

function concatFileLine(path) {
  return `file '${path.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`
}

function durationsMatch(actual, expected) {
  return actual >= expected - Math.max(0.9, expected * 0.06) && actual <= expected + Math.max(1.2, expected * 0.08)
}

async function tryStreamCopyMerge(original, continuation, originalInfo, continuationInfo, tempOut, listFile) {
  if (originalInfo.width !== continuationInfo.width || originalInfo.height !== continuationInfo.height) return { ok: false, reason: '分辨率不同' }
  if (originalInfo.videoCodec !== continuationInfo.videoCodec) return { ok: false, reason: '视频编码不同' }
  if (originalInfo.hasAudio !== continuationInfo.hasAudio) return { ok: false, reason: '音轨情况不同' }
  if (originalInfo.hasAudio && originalInfo.audioCodec !== continuationInfo.audioCodec) return { ok: false, reason: '音频编码不同' }
  if (Math.abs(originalInfo.fps - continuationInfo.fps) > 0.02) return { ok: false, reason: '帧率不同' }
  await fs.writeFile(listFile, `${concatFileLine(original)}\n${concatFileLine(continuation)}\n`, 'utf8')
  try {
    await runFFmpeg(['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', listFile, '-map', '0:v:0', '-map', '0:a?', '-c', 'copy', '-movflags', '+faststart', tempOut])
    const merged = await probeMedia(tempOut)
    const expected = originalInfo.duration + continuationInfo.duration
    if (!durationsMatch(merged.duration, expected)) return { ok: false, reason: `拼接后的时长异常（${merged.duration.toFixed(2)} 秒，预期约 ${expected.toFixed(2)} 秒）` }
    if (merged.width !== originalInfo.width || merged.height !== originalInfo.height) return { ok: false, reason: '拼接后的分辨率异常' }
    return { ok: true, merged }
  } catch (error) {
    return { ok: false, reason: formatProcessError(error) }
  } finally {
    await fs.rm(listFile, { force: true }).catch(() => {})
  }
}

async function reencodeMerge(original, continuation, originalInfo, continuationInfo, tempOut) {
  const W = Math.max(240, originalInfo.width - (originalInfo.width % 2))
  const H = Math.max(240, originalInfo.height - (originalInfo.height % 2))
  const fps = formatFps(originalInfo.fps)
  const videoFilter = input => `[${input}:v:0]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=${fps},format=yuv420p[v${input}]`
  const parts = [
    videoFilter(0),
    videoFilter(1),
    '[v0][v1]concat=n=2:v=1:a=0[v]',
  ]
  const audioNormalize = (input, label) => `[${input}:a:0]aresample=48000,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[${label}]`
  const args = ['-hide_banner', '-loglevel', 'error', '-y', '-i', original, '-i', continuation]
  const includeAudio = originalInfo.hasAudio || continuationInfo.hasAudio
  if (includeAudio) {
    if (!originalInfo.hasAudio) {
      args.push('-f', 'lavfi', '-t', String(Math.max(0.1, originalInfo.duration)), '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000')
      parts.push('[2:a:0]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a0]', audioNormalize(1, 'a1'))
    } else if (!continuationInfo.hasAudio) {
      args.push('-f', 'lavfi', '-t', String(Math.max(0.1, continuationInfo.duration)), '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000')
      parts.push(audioNormalize(0, 'a0'), '[2:a:0]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[a1]')
    } else {
      parts.push(audioNormalize(0, 'a0'), audioNormalize(1, 'a1'))
    }
    parts.push('[a0][a1]concat=n=2:v=0:a=1[a]')
  }
  args.push('-filter_complex', parts.join(';'), '-map', '[v]')
  if (includeAudio) args.push('-map', '[a]', '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2')
  args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', tempOut)
  await runFFmpeg(args, 20 * 60_000)
  const merged = await probeMedia(tempOut)
  const expected = originalInfo.duration + continuationInfo.duration
  if (!durationsMatch(merged.duration, expected)) throw new Error(`合并后的时长异常（${merged.duration.toFixed(2)} 秒，预期约 ${expected.toFixed(2)} 秒）`)
  return merged
}

async function mergeContinuation(originalPath, continuationPath, finalTarget, taskId) {
  if (!FFMPEG || !FFPROBE) throw new Error('本机缺少 ffmpeg 或 ffprobe，无法自动拼接')
  if (typeof originalPath !== 'string' || !existsSync(originalPath)) throw new Error('找不到原始视频文件')
  if (!existsSync(continuationPath)) throw new Error('找不到续写片段文件')
  const original = resolve(originalPath)
  const continuation = resolve(continuationPath)
  const originalInfo = await probeMedia(original)
  const continuationInfo = await probeMedia(continuation)
  if (!(originalInfo.duration > 0) || !(continuationInfo.duration > 0)) throw new Error('无法读取原片或续写片段的时长')
  await fs.mkdir(PARTS_DIR, { recursive: true })
  const token = `${taskId}-${process.pid}-${Date.now()}`
  const listFile = join(PARTS_DIR, `${token}-concat.txt`)
  const tempOut = join(dirname(finalTarget), `${token}-merging.mp4`)
  const expected = originalInfo.duration + continuationInfo.duration
  try {
    let method = 'stream-copy'
    let merged
    const copyResult = await tryStreamCopyMerge(original, continuation, originalInfo, continuationInfo, tempOut, listFile)
    if (copyResult.ok) {
      merged = copyResult.merged
    } else {
      await fs.rm(tempOut, { force: true }).catch(() => {})
      method = 'reencode'
      merged = await reencodeMerge(original, continuation, originalInfo, continuationInfo, tempOut)
    }
    await fs.rm(finalTarget, { force: true })
    await fs.rename(tempOut, finalTarget)
    return {
      method,
      expectedDuration: expected,
      mergedDuration: merged.duration,
      originalDuration: originalInfo.duration,
      continuationDuration: continuationInfo.duration,
    }
  } catch (error) {
    await fs.rm(tempOut, { force: true }).catch(() => {})
    throw error
  } finally {
    await fs.rm(listFile, { force: true }).catch(() => {})
  }
}

// ---------------------------------------------------------------------------
// Host plugin
// ---------------------------------------------------------------------------

export function apply(ctx) {
  const logger = ctx.logger
  const watchers = new Set()
  const waits = new Set()
  let disposed = false

  const wait = ms => new Promise(resolveWait => {
    if (disposed) {
      resolveWait()
      return
    }
    const entry = { resolve: resolveWait, timer: undefined }
    entry.timer = setTimeout(() => {
      waits.delete(entry)
      resolveWait()
    }, ms)
    waits.add(entry)
  })

  async function getRemoteStatus(job) {
    const provider = providerOf(job.provider)
    const taskId = job.taskId
    if (provider === 'ark') {
      const data = await gateway('ark', `/contents/generations/tasks/${encodeURIComponent(taskId)}`, { timeoutMs: 25_000 })
      const raw = String(data.status || '').toLowerCase()
      const mapped = { queued: 'PENDING', running: 'RUNNING', succeeded: 'SUCCEEDED', failed: 'FAILED', expired: 'FAILED', cancelled: 'CANCELED' }
      const status = mapped[raw] || 'UNKNOWN'
      const output = {
        task_status: status,
        video_url: data.content?.video_url,
        usage: { ...(data.usage || {}), ...(Number.isFinite(Number(data.duration)) ? { output_video_duration: Number(data.duration) } : {}) },
      }
      if (status === 'FAILED') {
        output.code = data.error?.code || raw || 'failed'
        output.message = data.error?.message || data.error?.code || `火山方舟视频任务${raw || '失败'}`
      }
      return { status, output, requestId: data.request_id || data.id || null }
    }
    const data = await gateway(provider, `/api/v1/tasks/${encodeURIComponent(taskId)}`, { timeoutMs: 25_000 })
    return { status: data.output?.task_status || 'UNKNOWN', output: data.output || {}, requestId: data.request_id }
  }

  async function downloadVideo(url, target) {
    if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) throw new Error('视频服务没有返回有效的下载地址')
    const response = await fetch(url, { signal: AbortSignal.timeout(30 * 60_000) })
    if (!response.ok || response.body === null) throw new Error(`下载视频失败（HTTP ${response.status}）`)
    const type = response.headers.get('content-type') || ''
    if (/^text\/html/i.test(type)) throw new Error('下载地址返回了网页而不是视频')
    await fs.mkdir(dirname(target), { recursive: true })
    const temp = `${target}.${process.pid}.downloading`
    try {
      await pipeline(Readable.fromWeb(response.body), createWriteStream(temp))
      const info = await fs.stat(temp)
      if (info.size < 1024) throw new Error('下载得到的视频文件异常')
      await fs.rm(target, { force: true })
      await fs.rename(temp, target)
    } catch (error) {
      await fs.rm(temp, { force: true }).catch(() => {})
      throw error
    }
  }

  async function processSucceededRemote(taskId, job, result) {
    const format = job.request?.parameters?.output_format === 'mov' ? 'mov' : 'mp4'
    const needsMerge = providerOf(job.provider) === 'happywan' && operationOf(job) === 'extend' && job.outputMode === 'merged'
    const rawTarget = needsMerge ? join(PARTS_DIR, `${taskId}-continuation.${format}`) : join(OUTPUTS_DIR, `${taskId}.${format}`)
    await updateJob(taskId, { status: 'DOWNLOADING' })
    const existing = await fileInfo(rawTarget)
    if (existing === undefined || existing.size < 1024) await downloadVideo(result.output.video_url, rawTarget)
    const downloaded = await fileInfo(rawTarget)
    if (downloaded === undefined || downloaded.size < 1024) throw new Error('续写/编辑结果文件未成功保存')
    const baseFinish = {
      usage: result.output.usage,
      remoteRequestId: result.requestId,
      rawOutput: rawTarget,
    }
    if (needsMerge) {
      await updateJob(taskId, { status: 'MERGING', parts: { continuation: rawTarget } })
      try {
        const finalTarget = join(OUTPUTS_DIR, `${taskId}.${format}`)
        const merge = await mergeContinuation(job.sourceVideo?.path, rawTarget, finalTarget, taskId)
        await updateJob(taskId, {
          ...baseFinish,
          status: 'SUCCEEDED',
          finishedAt: new Date().toISOString(),
          output: finalTarget,
          parts: { continuation: rawTarget },
          merge,
        })
      } catch (error) {
        await updateJob(taskId, {
          ...baseFinish,
          status: 'FAILED',
          finishedAt: new Date().toISOString(),
          parts: { continuation: rawTarget },
          failure: {
            code: 'merge-failed',
            message: `续写片段已经生成，但自动拼接失败：${String(error?.message || error)}。续写片段保存在 ${rawTarget}`,
          },
        })
      }
      return 'stop'
    }
    await updateJob(taskId, {
      ...baseFinish,
      status: 'SUCCEEDED',
      finishedAt: new Date().toISOString(),
      output: rawTarget,
    })
    return 'stop'
  }

  function watchTask(taskId) {
    if (disposed || watchers.has(taskId)) return
    watchers.add(taskId)
    void (async () => {
      let delay = FIRST_POLL_MS
      let consecutiveErrors = 0
      try {
        while (!disposed) {
          await wait(delay)
          if (disposed) break
          delay = POLL_MS
          try {
            const job = await readJob(taskId).catch(() => undefined)
            if (job === undefined) break
            const result = await getRemoteStatus(job)
            consecutiveErrors = 0
            if (result.status === 'SUCCEEDED') {
              const outcome = await processSucceededRemote(taskId, job, result)
              if (outcome === 'stop') break
            } else if (TERMINAL.has(result.status)) {
              await updateJob(taskId, {
                status: result.status,
                finishedAt: new Date().toISOString(),
                failure: {
                  code: result.output.code || result.status,
                  message: result.output.message || `任务${result.status === 'UNKNOWN' ? '不存在或已过期' : '未完成'}`,
                },
              })
              break
            } else {
              await updateJob(taskId, { status: result.status })
            }
          } catch (error) {
            if (disposed) break
            consecutiveErrors++
            logger?.warn?.(`happywan-video: task ${taskId} status/download attempt ${consecutiveErrors} failed: ${String(error?.message || error)}`)
            if (error?.httpStatus === 503 || consecutiveErrors >= 24) {
              await updateJob(taskId, {
                status: 'FAILED',
                finishedAt: new Date().toISOString(),
                failure: { code: error?.code || 'client-error', message: String(error?.message || error) },
              })
              break
            }
          }
        }
      } finally {
        watchers.delete(taskId)
      }
    })()
  }

  async function resumeWatchers() {
    const jobs = await listJobs()
    for (const job of jobs) {
      if (job.source !== 'ui' || !TASK_ID.test(job.taskId)) continue
      if (ACTIVE.has(job.status)) {
        watchTask(job.taskId)
        continue
      }
      if (job.status === 'SUCCEEDED') {
        const output = typeof job.output === 'string' ? resolve(job.output) : ''
        if (insideOutputs(output) && await fileInfo(output) === undefined) watchTask(job.taskId)
      }
    }
  }

  async function handleState() {
    const configured = hasApiKey('happywan')
    const providers = {}
    for (const [id, cfg] of Object.entries(PROVIDER_CONFIG)) {
      providers[id] = { label: cfg.label, keyRef: cfg.keyRef, configured: hasApiKey(id), experimental: cfg.experimental }
    }
    const jobs = await listJobs()
    jobs.sort((left, right) => Date.parse(right.submittedAt || 0) - Date.parse(left.submittedAt || 0))
    const visible = []
    for (const job of jobs.slice(0, 80)) {
      if (job.taskId && TASK_ID.test(job.taskId)) visible.push(await publicJob(job))
    }
    const tools = { ffmpeg: Boolean(FFMPEG && (existsSync(FFMPEG) || !/[\\/]/.test(FFMPEG))), ffprobe: Boolean(FFPROBE && (existsSync(FFPROBE) || !/[\\/]/.test(FFPROBE))) }
    return json(200, { ok: true, configured, providers, tools, jobs: visible })
  }

  async function handleSubmit(request) {
    try {
      let body
      try {
        body = await request.json()
      } catch {
        throw userError('请求内容不是有效的 JSON。')
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw userError('请求格式错误。')
      if (body.provider !== undefined && !Object.prototype.hasOwnProperty.call(PROVIDER_CONFIG, body.provider)) throw userError('不支持的视频平台。', 'provider-invalid')
      const provider = providerOf(body.provider)
      getApiKey(provider)
      const { apiRequest, storedRequest, extra } = await buildRequest(body)
      let data
      let taskId
      let remoteStatus = 'PENDING'
      if (provider === 'ark') {
        data = await gateway('ark', '/contents/generations/tasks', { method: 'POST', body: JSON.stringify(apiRequest) })
        taskId = typeof data.id === 'string' ? data.id : ''
        remoteStatus = data.status === 'running' ? 'RUNNING' : 'PENDING'
      } else {
        data = await gateway(provider, '/api/v1/services/aigc/video-generation/video-synthesis', {
          method: 'POST',
          headers: { 'X-DashScope-Async': 'enable' },
          body: JSON.stringify(apiRequest),
        })
        taskId = data.output?.task_id
        remoteStatus = data.output?.task_status || 'PENDING'
      }
      if (typeof taskId !== 'string' || !TASK_ID.test(taskId)) throw userError('视频服务没有返回有效的任务 ID。', 'bad-upstream', 502)
      const job = {
        taskId,
        status: remoteStatus,
        requestId: data.request_id || null,
        submittedAt: new Date().toISOString(),
        base: getBase(provider),
        source: 'ui',
        ...extra,
        request: storedRequest,
      }
      await writeJob(job)
      watchTask(taskId)
      return json(200, { ok: true, job: await publicJob(job) })
    } catch (error) {
      const status = Number.isInteger(error?.httpStatus) ? error.httpStatus : 500
      if (status >= 500) logger?.warn?.(`happywan-video: submit failed: ${String(error?.message || error)}`)
      return json(status, {
        ok: false,
        code: error?.code || 'error',
        error: error instanceof Error ? error.message : String(error),
        ...(error?.requestId ? { requestId: error.requestId } : {}),
      })
    }
  }

  async function handleDelete(request) {
    let body
    try {
      body = await request.json()
    } catch {
      return json(400, { ok: false, error: '请求内容不是有效的 JSON。' })
    }
    const taskId = typeof body?.taskId === 'string' ? body.taskId : ''
    if (!TASK_ID.test(taskId)) return json(400, { ok: false, error: '任务 ID 无效。' })
    let job
    try {
      job = await readJob(taskId)
    } catch (error) {
      if (error?.code === 'ENOENT' || error instanceof SyntaxError) return json(404, { ok: false, error: '该生成记录不存在或已被删除。' })
      throw error
    }
    if (ACTIVE.has(job.status)) {
      return json(409, { ok: false, code: 'task-active', error: '任务仍在生成、下载或拼接中，请等它完成后再删除。' })
    }
    const outputPaths = []
    if (typeof job.output === 'string' && job.output.length > 0) {
      const output = resolve(job.output)
      if (!insideOutputs(output)) {
        return json(403, { ok: false, code: 'outside-outputs', error: '这条记录的视频不在应用的输出目录中，无法从页面删除。' })
      }
      outputPaths.push(output)
    }
    if (typeof job.parts?.continuation === 'string') {
      const continuation = resolve(job.parts.continuation)
      if (insideOutputs(continuation)) outputPaths.push(continuation)
    }
    if (typeof job.rawOutput === 'string') {
      const raw = resolve(job.rawOutput)
      if (insideOutputs(raw)) outputPaths.push(raw)
    }
    let removedVideo = false
    for (const target of new Set(outputPaths)) {
      const info = await fileInfo(target)
      if (info !== undefined) {
        await fs.rm(target, { force: true })
        removedVideo = true
      }
    }
    if (job.sourceVideo?.owned === true && typeof job.sourceVideo.path === 'string') {
      const ownedInput = resolve(job.sourceVideo.path)
      if (insideInputs(ownedInput)) await fs.rm(ownedInput, { force: true }).catch(() => {})
    }
    await fs.rm(jobPath(taskId), { force: true })
    return json(200, { ok: true, taskId, removedVideo })
  }

  async function handleVideo(request) {
    try {
      const url = new URL(request.url)
      const taskId = url.searchParams.get('taskId') || ''
      if (!TASK_ID.test(taskId)) return json(400, { ok: false, error: '任务 ID 无效。' })
      const job = await readJob(taskId)
      if (job.status !== 'SUCCEEDED' || typeof job.output !== 'string') return json(404, { ok: false, error: '视频尚未生成完成。' })
      const path = resolve(job.output)
      if (!insideOutputs(path)) return json(403, { ok: false, error: '文件不在视频输出目录中。' })
      const info = await fileInfo(path)
      if (info === undefined) return json(404, { ok: false, error: '视频文件不存在或已被移动。' })
      const format = path.toLowerCase().endsWith('.mov') ? 'mov' : 'mp4'
      const download = url.searchParams.get('download') === '1'
      const headers = {
        'content-type': format === 'mov' ? 'video/quicktime' : 'video/mp4',
        'accept-ranges': 'bytes',
        'cache-control': 'private, no-store',
        'content-disposition': `${download ? 'attachment' : 'inline'}; filename="happywan-${taskId.slice(0, 8)}.${format}"`,
      }
      let start = 0
      let end = info.size - 1
      let status = 200
      const range = request.headers.get('range')
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
        if (!match || (match[1] === '' && match[2] === '')) {
          return new Response(null, { status: 416, headers: { 'content-range': `bytes */${info.size}` } })
        }
        if (match[1] === '') {
          const suffix = Number(match[2])
          start = Math.max(0, info.size - suffix)
        } else {
          start = Number(match[1])
          end = match[2] === '' ? info.size - 1 : Math.min(Number(match[2]), info.size - 1)
        }
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= info.size || end < start) {
          return new Response(null, { status: 416, headers: { 'content-range': `bytes */${info.size}` } })
        }
        status = 206
        headers['content-range'] = `bytes ${start}-${end}/${info.size}`
      }
      headers['content-length'] = String(end - start + 1)
      const stream = Readable.toWeb(createReadStream(path, { start, end }))
      return new Response(stream, { status, headers })
    } catch (error) {
      const status = error?.code === 'ENOENT' ? 404 : 500
      return json(status, { ok: false, error: status === 404 ? '找不到该视频任务。' : '读取视频失败。' })
    }
  }

  async function safeHandler(name, handler, request) {
    try {
      return await handler(request)
    } catch (error) {
      logger?.warn?.(`happywan-video: ${name} failed: ${String(error?.message || error)}`)
      return json(500, { ok: false, error: error instanceof Error ? error.message : String(error) })
    }
  }

  const routes = [
    { path: '/api/happywan-video.state', methods: ['GET'], handler: () => safeHandler('state', handleState) },
    { path: '/api/happywan-video.submit', methods: ['POST'], handler: request => safeHandler('submit', handleSubmit, request) },
    { path: '/api/happywan-video.delete', methods: ['POST'], handler: request => safeHandler('delete', handleDelete, request) },
    { path: '/api/happywan-video.video', methods: ['GET'], handler: request => safeHandler('video', handleVideo, request) },
  ]
  for (const route of routes) {
    ctx.effect(() => ctx.connection.fetch.register({
      path: route.path,
      methods: route.methods,
      requestBody: 'buffered',
      fetch: route.handler,
    }), `happywan-video: ${route.path}`)
  }

  ctx.effect(() => {
    resumeWatchers().catch(error => logger?.warn?.(`happywan-video: resuming tasks failed: ${String(error?.message || error)}`))
    return () => {
      disposed = true
      for (const entry of waits) {
        clearTimeout(entry.timer)
        entry.resolve()
      }
      waits.clear()
    }
  }, 'happywan-video: background task watchers')
}
