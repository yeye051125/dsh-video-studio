# Third-party notices

The plugin's original source code is licensed under the MIT License in `LICENSE`.

The Windows Release archive additionally bundles these unmodified third-party executable copies for offline media probing and local concatenation:

- `plugin/bin/win32-x64/ffmpeg.exe` — FFmpeg `N-92722-gf22fcd4483`, a GPL-enabled build (`--enable-gpl --enable-version3 --enable-libx264`).
- `plugin/bin/win32-x64/ffprobe.exe` — ffprobe `2022-04-07-git-607ecc27ed-full_build-www.gyan.dev`, a GPL-enabled full build.

FFmpeg is free software; these builds enable GPL components and are distributed in the hope that they will be useful, but WITHOUT ANY WARRANTY. Source code and license information are available from the FFmpeg project at https://ffmpeg.org/ and https://git.ffmpeg.org/ffmpeg.git (for the gyan.dev build, also https://www.gyan.dev/ffmpeg/builds/). The binaries are not part of the MIT-licensed plugin source and remain under their own licenses.
