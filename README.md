# 有栖正在看着你 · Arisu Is Watching You

**[下载 Wallpaper Engine 壁纸 ZIP](https://github.com/QIUYBAF/arisu-is-watching-you/releases/download/v5.0.0/Arisu_Is_Watching_You_WE_V5.zip)**　·　[发行说明和校验值](https://github.com/QIUYBAF/arisu-is-watching-you/releases/tag/v5.0.0)　·　[画笔源码](Arisu-V5/art)　·　[交互源码](Arisu-V5/live)

[Steam 创意工坊 · 3857452869](https://steamcommunity.com/sharedfiles/filedetails/?id=3857452869) 已开放订阅。使用 Wallpaper Engine 时可直接订阅，也可下载 ZIP 手动导入。

鼠标想从她眼前溜过去。照井有栖慢了半拍才转动眼睛，接着，嘴角动了一下。

![托腮的照井有栖望向光标，纸飞机从画面右下角飞过](Arisu-V5/poster.jpg)

「薇纷芳橙 · 代码绘画」第三期　/　橙酱主创 × Grace（AI）协作  
Web 壁纸 · 16∶9 · 最高 3840 × 2160 · 默认 60 FPS · 离线静音

## 放到桌面

**从工坊安装**　[打开作品页](https://steamcommunity.com/sharedfiles/filedetails/?id=3857452869)，点击「订阅」，等 Steam 下载完成后在 Wallpaper Engine 里选择《有栖正在看着你》。

**从 ZIP 安装**

1. 下载上方 **`Arisu_Is_Watching_You_WE_V5.zip`**，完整解压。保留 `Arisu-V5` 下的目录结构。
2. 在 Steam 中浏览 Wallpaper Engine 的本地文件。把整个 `Arisu-V5` 文件夹放进 `projects\myprojects\`。如果有同名项目，给新文件夹换个名字。
3. 在壁纸编辑器打开 `Arisu-V5/project.json`。在壁纸库中选择这张壁纸并应用。可以调整人物动作、背景动态、鼠标互动和帧率。壁纸引擎的全局帧率上限也会生效。

没有 Wallpaper Engine 也可以直接用新版 Edge 或 Chrome 打开解压后的 **`Arisu-V5/index.html`**。首次绘制需要片刻。运行时无需安装开发工具或访问网络。若桌面没有反应，请在空白处试试，桌面图标和其他窗口会优先接收点击。

## 试几次，再停一会儿

- 从画面边缘把光标移到脸旁，停几秒。她会追视，也会分心。移开片刻可以触发下一次驻留。
- 轻点额头，再尝试连点。留意眉间的排线和左边的「ふふっ」。
- 纸飞机、学生会笔记本、「ジッ」和「ふふっ」都能点。桌面只监听鼠标，不拦截按键。
- 克隆仓库后打开根目录的 **`preview.html`**。按 **M** 开关设置，**D** 切换 36 秒演示，**空格** 暂停或继续，**F** 全屏。演示使用预先编排的鼠标路径和镜头，退出演示即可亲手操作。桌面保持固定构图，不显示演示光标。

## 从画笔开始

`Arisu-V5/art/` 里的路径、渐变、笔压和网点画出 V4 的人物与校园。眼眉、发丝、手和制服分开作画。`live/plates.js` 划分图层，`rig.js` 与 `fibres.js` 处理接触、惯性和投影，`actor.js` 负责注意力和表情，`render.js` 负责 WebGL 2 合成，必要时退回 Canvas 2D。

源码可以直接运行。修改画笔后在地址末尾加 `?draw` 可跳过缓存。发行版用相同笔刷预绘透明层以缩短启动时间。只有初始占位图和工坊缩略图使用 JPEG，均可从源码重画。

### 构建与检查

需要 Node.js 22.14+ 和 npm。开发依赖是 Playwright，版本见锁文件。Windows 优先使用已安装的 Edge，也可以通过 `ARISU_BROWSER` 指定 Chromium 可执行文件。

```sh
npm ci
# 没有 Edge 或指定浏览器时安装 Chromium
npx playwright install chromium
npm run release
```

- `npm run poster` 可选，更新两个 JPEG。更改原画后在构建前执行。
- `npm run build` 离线执行绘制函数，在 `dist/Arisu-V5` 内生成缓存。开发依赖的首次安装需要联网。
- `npm test` 在离线浏览器测试悬停、五个点击区、属性、暂停恢复、4K 尺寸及演示首尾。也可运行 `node tools/check.cjs <解压后的项目目录>`。
- `npm run zip` 只打包壁纸运行文件。构建、测试、打包三步合并为 `npm run release`。浏览器版本和字体栅格化等环境差异可能影响生成字节，下载校验值仅对应发行包。

## 署名与使用范围

本作是[《学生会也有洞！》（生徒会にも穴はある！）](https://shonenmagazine.com/info/entry/seitokai_14/)的非官方同人创作。原作及角色权利归むちまろ及相应权利人所有。作品与原作者、出版社和动画制作方无官方关联。

仅对作者有权授权的原创程序代码采用 [MIT 许可](LICENSE)。许可不涵盖角色设计、原作、插画美术表达、渲染图、标识、音视频或其他第三方内容。不能据此取得这些内容的再发行或商业使用授权。Playwright 等工具按其各自许可使用。仓库与壁纸不包含原番片段、音乐、剪辑工程或个人素材。
