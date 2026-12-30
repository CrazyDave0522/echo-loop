# Proposal

## Why

同一条拿铁视频在两边都多了评论，只有抖音确认采用了选题。运营者需要从每次发布回查原建议、实际改动和可比数据，判断下周该试什么，以及还缺哪些证据。

## What Changes

- 在开发首页增加发布后复盘。串起[本周选题](/openspec/specs/local-topic-planner/spec.md)、[发布前评估](/openspec/specs/local-release-review/spec.md)和[错时双发](/openspec/specs/local-monitoring-demo/spec.md)的拿铁样例，按发布记录追溯建议，也可反查建议用在哪条作品上。
- 切换回放时点，核对首日评论、预测区间和迟到的数据。用周末补充的配方图文检查单发、零值和缺项。
- 对照仅有计数、读到用量追问和读到做法分享三种情况，调整下周清单。撤掉素材后重新检查能做的题目。
- 按[取数验证](/docs/product/platform-validation.md)记录个人接入的限制。只用模拟数据，不接入账号、不调用 AI、不代发作品、不实现小红书手动取数或改变自动监测验收条件。

## Capabilities

### New Capabilities

- `local-weekly-recap` 在本地用分平台的反馈复核建议和下周选题。

### Modified Capabilities

无。原有演示各自独立，复盘不读取其他页面的草稿或本地数据库。

## Impact

增加开发路由、样例关联与复盘规则、测试和试用说明。沿用现有组件和主题，不新增依赖、存储或服务。生产首页保持不变。真实作品预测偏差、连续取数与授权仍由 [discuss-content-operations](/openspec/changes/discuss-content-operations/tasks.md) 跟进。
