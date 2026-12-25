import '@fontsource/patrick-hand/index.css';
import '@fontsource/lxgw-wenkai/index.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-sans-sc/900.css';
import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
export const HAND = "'Patrick Hand', 'LXGW WenKai'";
export const BOLD = "'Noto Sans SC'";
const TEXT = '小克剪辑_最终版_打死不改(3).mp4素材转场文字调整闪光饱和度缩放冲击速度夜景拉面柴犬蹦迪导入出已自动保存终端写代码画时间轴预览板钻进去开工这段在发呆清爽太亮了稳拜旋翻页故障滑溶解片总长秒完收分享对焦中花字气泡霓虹好耶前方高能瞥警撤销修正空心入网唰哐当满爆表卡点渲染叮拿捏bgm.wav const Opus 5.5 BONK! Ctrl+Z NEON 0123456789:%x·—……?✓@#AIcode2video';
export const useFonts = () => {
  const [h] = useState(() => delayRender('fonts', {timeoutInMilliseconds: 60000}));
  useEffect(() => {
    Promise.all([
      document.fonts.load("20px 'Patrick Hand'", TEXT),
      document.fonts.load("20px 'LXGW WenKai'", TEXT),
      document.fonts.load(`700 20px ${BOLD}`, TEXT),
      document.fonts.load(`900 20px ${BOLD}`, TEXT),
    ]).then(() => continueRender(h));
  }, [h]);
};
