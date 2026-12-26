# 双平台取数验证

[返回技术选型](technology.md#个人开发者能拿到哪些数据) · [数据与监测](monitoring.md) · [AI 验证](ai-validation.md)

**2026-12-26 · 个人开发者 · 取数零支出**　目前没有验证通过的双平台自动取数渠道。抖音限制申请主体，小红书读取本人笔记仍需内测资格。已查的第三方方案也不能保证零支出。建议保留双平台目标，先用样例验证分析规则，暂不启用这些接口。

本轮只读公开文档、示例响应和脱敏样表，没有登录创作者账号、申请权限或调用取数接口。样例中的字段和数值仅用于核对，不代表试用账号的表现。

## 正常发布后能否自动跟踪

| 渠道 | 已查到的条件 | 仍缺什么 |
| --- | --- | --- |
| 抖音网站应用 | [个人身份可创建的应用](https://developer.open-douyin.com/docs/resource/zh-CN/developer/join/issues)不含网站应用。[视频互动数据](https://developer.open-douyin.com/capacity-center-page/capacity-detail/7448483112163590181)限制申请主体和用途，首次授权后次日才有完整数据。 | 尚未取得适用于回响的作品发现与分析权限。无法据此确认可用历史范围和免费额度。 |
| 抖音小程序 | [作者视频列表](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/reach-marketing/mount/self_mount/get-user-video-list)仅面向企业开发者，需作者授权，翻页游标限近 30 天。[单条公开视频](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/user-video-data/video-data)可查实时计数，[经营授权基础数据](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/user-recent-video-data/get-base-bc)后续约在次日上午 10 时刷新。 | 两种时效不能混用。游标限制无法证明能取全历史。未验证免费配额、完整视频和音轨，[评论列表](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/video-review-data/comment-list)标明暂不开放。 |
| 小红书图文和视频 | [创建应用](https://openaccount.xiaohongshu.com/console/apply)要求主体名称与营业执照一致。[基本信息权限](https://openaccount.xiaohongshu.com/docs/scope)不含笔记，读取本人笔记的 `read_notes` 仍在内测。[事件通知](https://openaccount.xiaohongshu.com/docs/webhook)只覆盖授权撤销和扫码确认。 | 未证实能自动发现两种体裁的发布、读取历史与评论正文、取得有序原图或有声视频。曝光、观看、统计截止时间、更新延迟和可持续免费额度均待核实。 |

## 公开样例实际读到了什么

### 抖音视频

本地分别解析了两份示例。没有证据表明两份示例来自同一作品，不能合并其字段。

| 样例 | 可以读到 | 不能推出 |
| --- | --- | --- |
| [官方单条视频响应](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/basic-abilities/video-id-convert/user-video-data/video-data) | 成功示例中有作品标识、发布时间、封面和分享链接。示例中的计数为播放 300、点赞 200、评论 100、分享 10。 | 未见评论正文、完整音视频和明确的统计截止时间。不能把响应里的 `now` 直接当作统计截止时间。 |
| [第三方导出示例](https://aicsi.cn/materials/tutorial) | 网页示例表有 14 列、1 行数据，播放 12,800，完播率 42%，5 秒完播率 66%，评论 126。 | 表里未见稳定的账号和作品标识、统计截止时间。单行数据不能还原增长过程，整体完播率不能定位观众在哪一秒离开。 |

接口文档还列出 HTTP 200 但业务码为 `28001018` 的未获权限情形。遇到这种响应，应把该次更新记为失败，保留上次有效值，不能把互动数清零。

### 小红书图文和视频

取 [3 份固定版本的公开演示表](https://github.com/DeanThompson/xhs-trail/tree/b07c18481dbef270f94c73a0bd55bef654e7d708/sample-data)，按文件名中的 260501、260508、260512 排序。跳过说明行，用第二行作表头，对照[样表读取方式](https://github.com/DeanThompson/xhs-trail/blob/b07c18481dbef270f94c73a0bd55bef654e7d708/src/xhs_trail/import_excel.py)，分别检查作品标识、体裁、发布时间和各项计数。

| 检查项 | 260501 | 260508 | 260512 |
| --- | ---: | ---: | ---: |
| 图文行数 / 其中有标识 | 20 / 5 | 20 / 5 | 20 / 5 |
| 视频行数 / 其中有标识 | 10 / 5 | 10 / 5 | 10 / 5 |
| 发布时间晚于文件名所示日期的行数 | 8 | 1 | 0 |
| 示例 01 图文的曝光 / 观看 / 评论 | 600 / 108 / 0 | 810 / 145 / 0 | 972 / 174 / 0 |
| 示例 04 视频的曝光 / 观看 / 评论 | 1,230 / 276 / 1 | 1,566 / 352 / 1 | 1,825 / 410 / 1 |

- **识别作品**　每份有 10 个不同的非空笔记标识，三份的标识集合相同，对应的标题、体裁和首次发布时间也一致。每份另有 20 行缺标识，标题和时间相符只能说明可能是同一篇。这 90 行不能直接算成 90 篇新笔记，也不能把空标识的行合为一篇。
- **比较时间**　三份均未提供明确的统计截止时间。示例 01 的首尾观看量相差 66，无法确定覆盖了几天。文件名中的日期尤其不能用来计算发布后 24 小时的表现。
- **区分缺项和零值**　图文示例的评论数是 0。样表没有评论正文、图片顺序或视频音轨，这些内容应标为未知。保留曝光和观看两列，不用它们代替抖音播放量，也不据此猜测评论主题。

## 第三方接口能否零支出

沿用[试用量示例](technology.md#首版哪些费用可以接受)，每隔 4 小时给两个账号各查一页。一天 12 次请求分属两个接口，免费资格要逐项查。

| 接口 | 价格页和计费规则 | 对试用的影响 |
| --- | --- | --- |
| [SandBase 抖音作品列表](https://www.sandbase.ai/apis/douyin/app-v3/user-post-videos) | 符合条件的接口按组织共享每天 100 次，UTC 零点重置，超过后本接口每次 0.001 美元。 | 列表每天 6 次。剩余额度还取决于组织内其他调用，翻页、查详情和重试另算。 |
| [SandBase 小红书笔记列表](https://www.sandbase.ai/apis/xiaohongshu/app-v2/user-posted-notes) | 该接口的费用问答列出每次从余额扣 0.01 美元，未列共享免费次数。 | 按标价每天 6 次为 0.06 美元，30 天为 1.80 美元。即使抖音未用完免费次数，也不能据此抵扣。 |
| [另一家供应商的蒲公英笔记列表](https://dataxapi.com/zh/apis/xiaohongshu/pgy/creators/notes/list/) | 每次 0.04 美元，新用户可试用两次，查询范围是蒲公英笔记案例。 | 试用次数不能覆盖持续监测，也未证明可以取得自有账号的全部作品。 |

以上是按价目表推算的金额，本轮没有产生接口费用。按 SandBase [计费说明](https://www.sandbase.ai/docs/guides/billing)，共享免费次数用尽不会自动拦截后续请求。[服务条款第 9、10 节](https://www.sandbase.ai/terms)仍要求遵守上游规则，支出控制也不能保证并发或延迟结算时零超支。拿不到授权依据或无法排除扣费时，不发起请求。

## 什么证据可以改变结论

1. 取得允许个人开发者为对应用户读取、保存和分析作品的依据，确认[账号归属和失效处理](dashboard.md#还有哪些选择)，核实免费资格、历史范围和超额停用条件。
2. 在获准样本中核对一条双发视频和一篇单发图文。逐次核对作品标识、发布时间、图序、视频与音轨、互动数据和缺项。手动补成品只能补充内容证据，不能替代自动取数。
3. 按[延迟取数示例](monitoring.md#什么时候记录和判断)分别保留检查时间和统计截止时间。记录关页期间的连续更新、延迟和中断恢复，确认不用反复导表也能做同一时段的比较。
