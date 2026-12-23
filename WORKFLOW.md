# 项目工作流程

1. 通过环境变量配置 OpenRouter 和 Bark 凭证。
2. 执行 `npm run once`，或通过 GitHub Actions 定时触发。
3. 并行抓取已接入的数据源，使用 OpenRouter 生成摘要。
4. 将结果推送至配置的 Bark 设备。

配置项、部署方式和限制见 [README](README.md)。Vercel 接口当前采用响应后异步执行，可能无法完成任务，部署前需要验证。
