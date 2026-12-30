# 《大门塘 · 回音》网页发布

线上入口在 `damentang/huiyin/index.html`。仓库包含可直接使用的网页资源。请保留同级的 echo、fonts 和 ferry 目录。

## 修改素材

在仓库根目录执行。原始无损图在 `art/hd`，网页传输副本在 `art/web`。保持物件透明边距和场景坐标不变。

- 有场景或道具修改时运行 `node tools/huiyin/web-art.mjs`。它生成两档场景和一套物件，并检查尺寸、透明度与编码质量。
- 街景、物件摆放或阴影发生变化时运行 `node tools/huiyin/poster.mjs`。标题与序章开场共用完整构图，首次调查再换到独立图层。
- 菜单、章节、地点或正文字体变化时运行 `python tools/huiyin/menu-font.py`。衍生字体沿用 `type/OFL.txt` 中的许可证。

图片构建用 Node 20+ 和带 libwebp 的 FFmpeg。封面与浏览器测试使用 playwright-core 和本机 Chromium，可用 HUIYIN_BROWSER 指定程序路径。字体工具使用 fontTools 和 brotli。

## 每次发布

1. 运行 `node tools/huiyin/web-version.mjs`，按照图片、配音、字体、脚本和样式的内容更新网页入口的缓存版本号。
2. 运行 `node tools/huiyin/web-version.mjs --check` 和 `node tools/huiyin/web-test.mjs`。后者在本地拦截请求，检查两种尺寸、下载失败、延迟到达、高清放大和续玩。两项图片构建也支持 `--check`。
3. 发布静态文件时让新资源先于入口生效。入口应每次重新验证，带内容版本号的资源可以长期缓存。开启 HTML、CSS 和 JS 的 gzip 压缩。
4. 在无缓存窗口检查标题、开局、首次调查和读档。检查主菜单没有下载完整正文字体、配音、独立道具或高清源图，放大后仍能加载原图。
