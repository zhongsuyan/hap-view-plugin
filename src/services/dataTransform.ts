/**
 * 数据转换工具
 */

import type { DormitoryData, ChartData, Resident } from '../types';

/**
 * 转换宿舍数据为图表数据
 */
export function transformDormitoryToChartData(
  data: DormitoryData[]
): ChartData[] {
  const statusCount: Record<string, number> = {};

  data.forEach((dorm) => {
    statusCount[dorm.status] = (statusCount[dorm.status] || 0) + 1;
  });

  return Object.entries(statusCount).map(([name, value]) => ({
    name: getStatusLabel(name),
    value,
  }));
}

/**
 * 转换占用率数据
 */
export function transformOccupancyData(data: DormitoryData[]): ChartData[] {
  return data.map((dorm) => ({
    name: dorm.name,
    value: Math.round((dorm.occupied / dorm.capacity) * 100),
    capacity: dorm.capacity,
    occupied: dorm.occupied,
  }));
}

/**
 * 按楼栋分组数据
 */
export function groupByBuilding(data: DormitoryData[]): Record<string, DormitoryData[]> {
  return data.reduce((acc, dorm) => {
    if (!acc[dorm.building]) {
      acc[dorm.building] = [];
    }
    acc[dorm.building].push(dorm);
    return acc;
  }, {} as Record<string, DormitoryData[]>);
}

/**
 * 计算统计数据
 */
export function calculateStatistics(data: DormitoryData[]) {
  const total = data.length;
  const totalCapacity = data.reduce((sum, dorm) => sum + dorm.capacity, 0);
  const totalOccupied = data.reduce((sum, dorm) => sum + dorm.occupied, 0);
  const occupancyRate = totalCapacity > 0 
    ? Math.round((totalOccupied / totalCapacity) * 100) 
    : 0;

  const statusCount = data.reduce((acc, dorm) => {
    acc[dorm.status] = (acc[dorm.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total,
    totalCapacity,
    totalOccupied,
    occupancyRate,
    statusCount,
  };
}

/**
 * 获取状态标签
 */
function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    available: '可用',
    full: '已满',
    maintenance: '维护中',
  };
  return labels[status] || status;
}

/**
 * 格式化日期
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN');
}

/**
 * 筛选数据
 */
export function filterData<T extends Record<string, any>>(
  data: T[],
  filters: Record<string, any>
): T[] {
  return data.filter((item) => {
    return Object.entries(filters).every(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        return true;
      }

      if (Array.isArray(value)) {
        return value.length === 0 || value.includes(item[key]);
      }

      if (typeof value === 'string') {
        return String(item[key]).toLowerCase().includes(value.toLowerCase());
      }

      return item[key] === value;
    });
  });
}
