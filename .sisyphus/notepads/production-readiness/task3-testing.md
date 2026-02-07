## Task 3: 测试基础设施

**状态**: 进行中

**完成情况**:
- [x] 测试文件已存在 (tests/api.test.ts, tests/sina-source.test.ts, tests/eastmoney-source.test.ts)
- [x] vitest.config.ts 已创建
- [ ] 需要安装依赖 @vitejs/plugin-react, jsdom
- [ ] 需要创建 tests/setup.ts

**注意事项**:
- 测试使用了 vitest 和 @testing-library/react
- 需要配置 jsdom 环境
- 需要添加路径别名支持

**下一步**:
1. 安装缺失的依赖
2. 创建 tests/setup.ts 文件
3. 验证测试可以运行
