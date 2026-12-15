# Just-Like-This

一个带点冷幽默的日常决策与解压工具集。首页有 18 个工具，支持中英文和暖阳、微凉、静夜三种主题。

按用途筛选，点星星加入“我的收藏”。“随便来一个”会从当前列表里随机打开工具。收藏为空时，会从全部工具里挑选。

## 在线预览

https://just-like-this.vercel.app/

## 功能模块

| 分类 | 玩法 |
| --- | --- |
| 做个决定 | 用万能转盘设置 2–8 个选项和各自权重。抛硬币可以自由抛、三局两胜或五局三胜。 |
| 做个决定 | 晚饭可以筛选预算、口味和忌口，默认跳过近 72 小时抽中的菜。“今天喝什么”会一起抽甜度和冰量。 |
| 做个决定 | “买不买”能把价格换算成工作时长。“约会去哪儿”按预算、环境和距离推荐半日路线。 |
| 上班摸鱼 | 摸鱼计算器按月薪和工时估算休息时的收入。下班倒计时显示离下班、周末和发薪还有多久。逃离借口可以一键复制。 |
| 放松一下 | 敲木鱼解锁连击、成就和小猫装扮。还可以捏泡泡、粉碎烦恼、扔掉纸团、玩真心话大冒险，或把雨声、火声、海浪和咖啡馆的声音混在一起。 |
| 今日限定 | 看今日穿搭插画和未来三天天气、抽今日人设、查看运势和宜忌。今日签按本地日期固定，加签不影响原签，两者都能保存成图片。 |

### 小猫和彩蛋

- 早中晚去首页摸摸小猫，连点几下试试。敲木鱼获得的功德可兑换番茄小帽、薄荷猫窝和小鱼挂饰。
- 右上角的礼物里藏着“老板来了”、今日宜忌、电子垃圾桶和人生重启。按 F8 切到模拟表格并停止音效，再按 F8 或 Esc 返回。

### 数据与估算

- 收藏、界面偏好、功德和装扮、下班时间、发薪日以及近期晚饭抽选记录由当前浏览器保存。工资、摸鱼计时和烦恼文字不会写入本地存储。刷新会清空工资和计时。
- 默认按每月 22 天、每天 8 小时估算时薪，可调整。周末按周五下班开始计算，不考虑节假日调休。发薪日超过当月天数时按月末计算。
- 菜品价格、口味和约会开销是估计值。忌口按关键词匹配，过敏食材请另行核对。半日路线是活动建议，高德地点单独列出。
- 手动输入城市或允许定位后，穿搭工具向 Open-Meteo 请求天气。周边地点查询使用高德。环境声由浏览器合成。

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
│   ├── Companion.jsx
│   ├── DailyExtras.jsx
│   ├── Extras.jsx
│   ├── Fortune.jsx
│   ├── Pickers.jsx
│   ├── RelaxTools.jsx
│   ├── WorkTools.jsx
│   ├── relaxAudio.js
│   ├── *.css
│   ├── cat.svg
│   ├── nap.svg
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
