# 床位选择功能说明

## 功能概述

床位选择组件提供了类似电影院选座的交互式床位选择界面，支持根据床位类型、宿舍、楼栋进行筛选和选择。

## 主要特性

### 1. 可视化床位布局
- **网格布局**：床位以网格形式展示，类似电影院座位图
- **上下铺区分**：
  - 上铺：紫色左边框
  - 下铺：绿色左边框
- **状态颜色**：
  - 🟢 绿色：可用床位
  - 🔴 红色：已占用床位
  - 🔵 蓝色：已选择床位
  - 🟠 橙色：维护中床位
  - 🟣 紫色：已预订床位

### 2. 筛选功能
- **按楼栋筛选**：选择特定楼栋查看床位
- **按楼层筛选**：选择特定楼层查看床位
- **按宿舍筛选**：选择特定宿舍查看床位
- **按床位类型筛选**：筛选上铺、下铺、单床、双床

### 3. 交互功能
- **点击选择**：点击可用床位进行选择
- **多选支持**：支持同时选择多个床位（可配置）
- **悬停提示**：鼠标悬停显示床位详细信息
- **选择计数**：实时显示已选择床位数量
- **清除选择**：一键清除所有选择
- **确认选择**：确认选择并显示详情

### 4. 数据展示
- **按行分组**：床位按行分组显示，更清晰
- **床位信息**：显示床位号、类型、状态
- **图例说明**：底部显示状态图例和提示

## 使用方法

### 基本使用

```tsx
import { BedSelection } from './components/BedSelection';

<BedSelection
  config={hapConfig}
  onSelectionChange={(selectedBeds) => {
    console.log('Selected beds:', selectedBeds);
  }}
/>
```

### 高级配置

```tsx
<BedSelection
  config={hapConfig}
  options={{
    building: 'A栋',        // 默认楼栋
    floor: 1,               // 默认楼层
    dormitoryId: 'xxx',     // 默认宿舍
    bedType: 'lower',       // 默认床位类型
    allowMultiple: true,    // 允许多选
    maxSelection: 5,        // 最大选择数量
  }}
  onSelectionChange={(selectedBeds) => {
    // 处理选择变化
  }}
/>
```

## 数据格式

### 床位数据 (Bed)

```typescript
interface Bed {
  id: string;              // 床位ID
  bedNumber: string;       // 床位号，如 "1-下"
  bedType: 'upper' | 'lower' | 'single' | 'double';
  status: 'available' | 'occupied' | 'selected' | 'maintenance' | 'reserved';
  dormitoryId: string;     // 宿舍ID
  dormitoryName: string;   // 宿舍名称
  building: string;        // 楼栋
  floor: number;           // 楼层
  room: string;            // 房间号
  position: {              // 布局位置
    row: number;           // 行
    col: number;           // 列
  };
}
```

## 布局说明

### 床位生成规则
- 每两个床位为一对上下铺
- 每行显示4个床位（2对上下铺）
- 床位按行、列位置排序显示

### 布局示例

```
宿舍 A栋101室
┌─────┬─────┬─────┬─────┐
│ 1-下 │ 1-上 │ 2-下 │ 2-上 │  ← 第1行
├─────┼─────┼─────┼─────┤
│ 3-下 │ 3-上 │ 4-下 │ 4-上 │  ← 第2行
└─────┴─────┴─────┴─────┘
```

## 测试数据

项目包含模拟数据生成功能，用于开发和测试：

```typescript
import { generateMockDormitories } from './utils/mockData';

const mockData = generateMockDormitories();
// 生成包含多个楼栋、楼层、宿舍的模拟数据
```

## 样式定制

床位选择组件使用 CSS 类名，可以通过覆盖样式进行定制：

- `.bed-selection-container` - 容器样式
- `.bed-item` - 床位卡片样式
- `.bed-item.selected` - 已选择状态
- `.bed-item.disabled` - 禁用状态
- `.bed-type-upper` - 上铺样式
- `.bed-type-lower` - 下铺样式
- `.bed-row` - 床位行样式

## 注意事项

1. **数据加载**：如果 HAP API 不可用，会自动使用模拟数据
2. **选择限制**：已占用和维护中的床位不可选择
3. **多选模式**：默认支持多选，可通过 `allowMultiple` 配置
4. **响应式**：组件支持移动端和桌面端响应式布局

## 后续优化建议

1. 添加床位详情弹窗
2. 支持床位预订功能
3. 添加床位搜索功能
4. 支持批量操作
5. 添加床位使用历史记录
