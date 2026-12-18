# 演唱会指南静态官网

将本目录完整上传到静态站点托管服务即可提供访问。页面、脚本和图片都使用相对路径，可从域名根目录或子目录提供服务，无需安装依赖或执行构建。

## 本地预览

从仓库根目录运行

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory site
```

打开 [本地官网](http://127.0.0.1:8080/) 查看首页。

## 页面与交互

- `index.html` 展示演出与场馆、座位视角、往返交通、纪念票根和常见问题。「预览 App」打开应用截图，支持左右滑动、方向键切换和 Esc 关闭。
- `privacy.html` 保留政策正文、更新日期和各节锚点。首页的票根问答直接链接到「行程、票根与照片」。
- `scripts.js` 负责导航、选项切换和图片预览。禁用 JavaScript 后可直接浏览各部分，点击图片可打开原图。

## 更新样式与素材

- `styles.css` 中的主题变量对应 `app/lib/ui/theme.dart`。手机页面两侧各留 20px，宽度不超过 360px 时各留 16px。
- `assets/headings.woff2` 是从 `app/assets/fonts/AlimamaFangYuanTiVF-Thin.ttf` 提取的字形子集。改动标题或品牌名后，用两页的 `h1`、`h2` 和 `.brand` 文字重新生成子集。字体为[阿里妈妈方圆体 VF](https://www.iconfont.cn/fonts/detail?cnid=pOvFIr086ADR)，Copyright (c) 2023 Alibaba (China) Co., Ltd.
- `assets/live-stage.webp` 为生成的舞台氛围图。`assets/tours/` 和 `assets/venues/` 使用 App 内的巡演海报和场馆示意图。首页展示的是选取的场次示例，不会自动同步演出目录。
- 座位和交通图片来自新版 App 实际界面。替换各看台截图时，保持场次一致并核对分区号。四种票根图片使用 App 的公开分享样式。
- `index.html` 中的 `data-image` 对应 `assets/` 下的 WebP 文件名（不含扩展名）。更换预览图时，同步检查默认图片、放大链接和 `scripts.js` 中的 `sets.app`。

有正式域名后，可补充 Open Graph 分享图片的绝对地址。应用商店链接、联系信息和备案号在核实后按需加入。
