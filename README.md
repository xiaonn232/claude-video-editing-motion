# claude-video-editing-motion

用 [Remotion](https://www.remotion.dev/) 代码复刻的 30 秒手绘风动效：小克写出一个剪辑软件，再钻进去剪完一条视频。

- 1280×720，30 fps，900 帧
- 画面全部是 React + SVG，没有使用原视频的画面或截图
- 配乐和音效由 `scripts/make-audio.mjs` 合成，不是原片音频

## 运行

需要 Node.js 18 以上。

```bash
npm ci
npm run studio     # 打开预览
npm run render     # 输出 out/editing-motion.mp4
```

重新生成配乐：

```bash
node scripts/make-audio.mjs
```

## 结构

| 文件 | 内容 |
|---|---|
| `src/lib.ts` | 缓动、镜头关键帧、播放头关键帧 |
| `src/scenes.tsx` | 手机里的 4 段画面：夜景、拉面、柴犬、蹦迪 |
| `src/Crab.tsx` | 角色和可伸缩手臂 |
| `src/Editor.tsx` | 剪辑软件界面、时间线、手机 |
| `src/EditingMotion.tsx` | 角色调度、道具、贴纸、转场特效、结尾 |

## 来源

动效创意来自 [Motion Face](https://motionface.cc/?recording=e3ee409a-50f7-4b4a-af27-288226e47a57) 上的「claude_剪视频过程motion」，版权归原作者。本仓库是学习性质的代码复刻，和原作者、Anthropic 没有关联。

字体：Patrick Hand、LXGW WenKai（霞鹜文楷）、Noto Sans SC，均为 SIL OFL 1.1，通过 Fontsource 安装。Remotion 有自己的许可条款，公司使用前请查看其官网。
