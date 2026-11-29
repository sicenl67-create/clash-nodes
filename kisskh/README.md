# KissKH 影视TV 接口

给 **影视TV（FongMi/TV 5.9.0）** 用的 KissKH 爬虫接口（QuickJS 爬虫模块，`type: 3`）。

## 怎么装

在电视上打开 影视TV → **设置 → 配置**，填这一条（加速）：

```
https://gh-proxy.com/https://raw.githubusercontent.com/sicenl67-create/clash-nodes/main/kisskh/tv.json
```

备用链接（加速站挂了时换这条，内容相同）：

```
https://ghfast.top/https://raw.githubusercontent.com/sicenl67-create/clash-nodes/main/kisskh/tv.json
```

再备用（需能打开 raw.githubusercontent.com）：

```
https://raw.githubusercontent.com/sicenl67-create/clash-nodes/main/kisskh/tv.json
```

填好确认后，配置列表里会多一个 KissKH，点进去就是剧集列表；原来的配置不会被删，随时能切回。

## 分类

最新更新 / 最新上架 / 高分榜 / 最多观看 / 即将上线 / 韩剧 / 国产剧 / 泰剧 / 日剧 / 台剧 / 港剧 / 菲剧 / 电影 / 剧集

## 播放

- 播放地址是站点自己的 HLS（`*.cdnvideo11.shop`），走 `enc-dec.app` 取签名，不经第三方解析器。
- 播放时会自动带上 KissKH 自带的外挂字幕（英语默认选中，另有阿拉伯语/高棉语/印尼语/马来语）。

## 换域名

`tv.json` 里的 `ext` 留空时默认走 `https://kisskh.do`。站点换域名（`kisskh.la` 等）时，
把 `ext` 填成新域名即可，不用改代码：

```json
"ext": "https://kisskh.la"
```

## 文件

- `kisskh.js` —— 爬虫本体（`export default class extends Spider`，`import {Spider} from "catvod"`）
- `tv.json` —— 影视TV 配置

## 说明

接口只抓 KissKH 公开网页接口；视频与字幕都来自站点自己的 CDN，播放时电视需要能连通
`kisskh.do`、`cdnvideo11.shop`、`sub.cdnvideo11.shop` 与 `enc-dec.app`，国内直连不通时开 Clash 规则模式即可。
