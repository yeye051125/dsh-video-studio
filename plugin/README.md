# @local/dsh-happywan-video

DSH Desktop/Web profile plugin that adds a **视频生成 / HappyWan video studio** entry to the sidebar.

## Modes

**v1.3.0 provider status:** HappyWan remains fully verified. The generate UI also offers two clearly labelled **experimental** adapters: Volcengine Ark Seedance (`ARK_API_KEY`) and Alibaba Cloud Bailian Wan (`DASHSCOPE_API_KEY`, `wan2.7-t2v` text-to-video only). Their request formats follow official documentation and passed local mock contract tests, but they have **not been tested with real keys**. Keys are platform-specific. Unconfigured providers are disabled client-side and rejected by the Host before any upstream call. Continuation and editing remain HappyWan-only.

- **Text / image generation**: text-to-video, reference-image, first-frame, and last-frame generation.
- **Continue video**: backward extension (`reference_task_type: extend`) from a local MP4/MOV or a finished history video. Host builds the `@视频1` continuation prompt and sends local videos inline as data URIs (verified working with this gateway).
  - `outputMode: merged`: the native API returns only the new clip. The Host downloads it to `outputs/.parts/<task_id>-continuation.mp4`, concatenates original + clip locally, and writes the complete video to `outputs/<task_id>.mp4`. It first tries ffmpeg `-c copy`; differing parameters or copy/validation failure fall back to libx264/AAC re-encoding normalized to the original dimensions and fps. The original is never modified.
  - `outputMode: clip`: the new clip becomes the standalone output `outputs/<task_id>.mp4`.
- **Edit video**: `reference_task_type: edit`, smart duration (`-1`), adaptive ratio, result saved as a new file.

## Runtime data

- `../jobs/<task_id>.json` — durable parameters, operation, output mode, source metadata and status; never an API key or embedded media bytes.
- `../outputs/<task_id>.mp4` — final downloadable result.
- `../outputs/.parts/<task_id>-continuation.mp4` — the raw continuation clip for merged jobs (removed together with the job).
- `../inputs/<uuid>-source.*` — owned copies of uploaded/remote source videos (removed with the owning job). History jobs reference `../outputs` and never own/delete another job's file.

## Host routes

- `GET /api/happywan-video.state` — configuration, ffmpeg/ffprobe availability, public job history.
- `POST /api/happywan-video.submit` — validation + native task submission + background watcher/merge.
- `POST /api/happywan-video.delete` — removes only the job's final/raw/owned-input files and record; active jobs → 409, outside-output paths → 403.
- `GET /api/happywan-video.video?taskId=...` — Range-capable local streaming / download.

## Tools & configuration

- Credential: `HAPPYWAN_API_KEY` in `~/.dsh/.credentials.yaml` refs or environment.
- Optional overrides: `HAPPYWAN_BASE_URL`, `HAPPYWAN_FFMPEG`, `HAPPYWAN_FFPROBE`.
- The distributable Windows x64 archive bundles tested `bin/win32-x64/ffmpeg.exe` (GPL build with libx264) and `ffprobe.exe`; the Host prefers these bundled tools, then existing local installations, then PATH. The state endpoint reports availability.

Install via DSH Plugin Manager (`install_bundle` with this absolute directory). After editing Host code, re-compose the installed bundle (toggle it disabled/enabled) so the running Host reloads it; editing client files alone only hot-reloads the page.

See `docs/DETAIL.md` for the complete user-facing behavior, storage, and verification notes.
