![Tidal Post 207 · 潮汐邮局](assets/cover.png)

[Play with English guide](https://sh1rany.github.io/tidal-post-database-game/guide.html)  ·  [直接开始游戏](https://sh1rany.github.io/tidal-post-database-game/)  ·  [English](README.md)

# 潮汐邮局

**南港和北港都有 07 号信箱，怎样才能寄对？** 在海盐埠，先试试只用箱号，再把港口与箱号合在一起。多加姓名还能分清信箱，但这时就不再是最小的候选键了。

- [扬帆启航](https://sh1rany.github.io/tidal-post-database-game/)，用方向键或滑动换道、收信。想直接解谜可点「代航靠岸」。[英文随玩指南](https://sh1rany.github.io/tidal-post-database-game/guide.html)会跟随第一段航程和第一道机关。
- 13 个港口、39 道主线机关、26 个漂流瓶委托。内容从键和连接，到并发事务、日志恢复、分布式数据库和 XML。每站都附有[离线航海笔记](src/ports.js)。
- 三处 SQL 机关可以通过 [sql.js](src/engine.js) 在内存里实际执行查询。浏览器禁用 WebAssembly 时用固定数据推演。没有 WebGL 2 时可用二维海面。
- 进度保存在当前浏览器。换设备可导出 `.tide`。[下载整个项目](https://github.com/sh1ranY/tidal-post-database-game/archive/refs/heads/main.zip)后打开 `docs/index.html` 即可离线运行。

## 验证范围

[规则检查](qa/rules.mjs)涵盖 72 次 SQL 核验和 11,220 次交互检查。Chrome [完整流程](qa/campaign.mjs)用 282 次操作跑完 13 段航程和 39 道主线，覆盖试练、存档导入导出与重玩。使用代航，因此记录为 26/39 颗星。另行通过 26 个漂流瓶任务，检查了 13 种视口尺寸和 8 个画面。

[英文说明](README.md)列出复跑命令。模拟视口无法代表实体手机性能，学习效果尚未测量。场景和数据为原创示例，未附原题、课件或私人存档。
