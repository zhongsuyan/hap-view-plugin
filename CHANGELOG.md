# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-12-XX

### Added
- 初始版本发布
- 数据概览功能
  - 统计卡片显示关键指标
  - 数据可视化图表（饼图、柱状图）
  - 可排序、可筛选的数据表格
- 床位选择功能
  - 类似电影院选座的交互式床位选择界面
  - 支持按楼栋、楼层、宿舍、床位类型筛选
  - 可视化床位状态（可用、已占用、已选择、维护中、已预订）
  - 支持单选和多选模式
  - 实时显示已选择床位数量
- HAP 数据集成
  - HAP MCP 客户端支持
  - 自动数据刷新
  - 模拟数据支持（用于开发和测试）
- 响应式设计
  - 适配桌面端和移动端
  - 优化的用户体验

### Features
- React 18 + TypeScript
- Ant Design 5 UI 组件库
- Recharts 图表库
- Vite 构建工具
- 完整的类型定义
