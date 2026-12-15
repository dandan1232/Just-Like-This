# Just-Like-This

一个带点冷幽默的日常决策与解压工具集。首页用手绘插图展示九个小工具，支持中英文和暖阳、微凉、静夜三种主题。

按“做个决定”“放松一下”“今日限定”筛选工具，点星星加入“我的收藏”。点“随便来一个”会从当前列表里随机打开工具。收藏为空时，会从全部工具里挑选。收藏、语言和主题保存在当前浏览器中。

## 在线预览

https://just-like-this.vercel.app/

## 功能模块

- 晚饭决策姬：随机抽选菜单，缓解选择焦虑
- 买不买决策器：给出裁决与理由，提供“心理借口”
- 赛博木鱼：敲一下积攒功德，快速解压
- 逃离借口：生成荒诞但自洽的摸鱼理由
- 约会去哪儿：输入地点，老虎机抽取约会目的地
- 今日运势：抽取今日关键词、幸运色和幸运物，也可以再抽一签
- 今日穿搭：基于位置与天气的穿搭建议
- 今日人设：随机赋予今日标签
- 抛硬币：可以给正反面写上自己的选项，投掷次数在关闭弹窗后清零

## 技术栈

- React (Hooks)
- Tailwind CSS
- Lucide-React
- Vite

## 启动方式

```bash
npm install
npm run dev
```

## 环境变量

如需启用“约会去哪儿”的周边地点搜索，请创建 `.env.local` 并填入：

```bash
VITE_AMAP_KEY=你的高德KEY
```

## 目录结构

```
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── src
│   ├── App.jsx
│   ├── Home.jsx
│   ├── ToolArt.jsx
│   ├── CoinToss.jsx
│   ├── coin-toss.css
│   ├── cat.svg
│   ├── nap.svg
│   ├── index.css
│   └── main.jsx
└── README.md
```

## 旧版截图
![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)
![alt text](image-3.png)
![alt text](image-4.png)
![alt text](image-5.png)
![alt text](image-6.png)
![alt text](image-7.png)
> 在赶工...
