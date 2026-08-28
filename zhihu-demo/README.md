# zhihu-demo

知乎黑客松基础版骨架项目（未接入知乎账号 OAuth），经官方 `zhihu-cli` 调用知乎开放平台接口。

## 能力

| 页面 | 接口 | CLI 命令 |
| --- | --- | --- |
| 热榜 | `GET /api/hot?limit=` | `hot` |
| 搜索 | `GET /api/search?q=&type=zhihu\|global&count=` | `search zhihu` / `search global` |
| 直答 | `POST /api/answer` `{query, model}` | `answer` |
| 我的内容 | `GET /api/me/contents?type=&limit=` | `me contents` |
| 我的关注 | `GET /api/me/followees?limit=` | `me followees` |
| 我的收藏 | `GET /api/me/favorites/recent`、`/api/me/favorites/lists` | `me favorites recent` / `me favorites lists` |
| 知识库 | `GET /api/knowledge/bases?scope=`、`GET /api/knowledge/items?baseId=` | `knowledge bases` / `knowledge items` |

说明：接口为开发者绑定（Access Secret 已配置于本机钥匙串）；「我的内容/关注/收藏/知识库」读取的是该 Access Secret 所属账号本人的公开数据。手册中的「知乎故事」官方 CLI 暂未封装，未接入。

## 运行

```bash
npm test
npm run check
npm start
```

打开 http://127.0.0.1:4173/ 即可体验。
