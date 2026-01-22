/**
 * 床位服务 - 处理床位数据和布局
 */

import type { Bed, BedLayout, BedType, BedStatus, DormitoryData } from '../types';

/**
 * 生成床位数据（模拟数据，实际应从 API 获取）
 * 类似电影院选座布局：上下铺成对排列
 */
export function generateBedsFromDormitory(dormitory: DormitoryData): Bed[] {
  const beds: Bed[] = [];
  
  // 计算需要多少对上下铺
  const bedPairs = Math.ceil(dormitory.capacity / 2);
  // 每行显示2对上下铺（4个床位）
  const bedsPerRow = 4;
  const rows = Math.ceil((bedPairs * 2) / bedsPerRow);
  
  let bedIndex = 1;
  let occupiedCount = 0;
  
  // 按行生成床位
  for (let row = 1; row <= rows; row++) {
    const bedsInThisRow = Math.min(bedsPerRow, dormitory.capacity - (row - 1) * bedsPerRow);
    
    for (let col = 1; col <= bedsInThisRow; col++) {
      // 每两个床位为一对上下铺
      const pairIndex = Math.floor((bedIndex - 1) / 2) + 1;
      const isUpper = bedIndex % 2 === 0;
      const bedType: BedType = isUpper ? 'upper' : 'lower';
      const bedNumber = `${pairIndex}-${bedType === 'lower' ? '下' : '上'}`;
      
      // 根据已入住数量确定状态
      const status: BedStatus = 
        occupiedCount < dormitory.occupied 
          ? 'occupied' 
          : dormitory.status === 'maintenance' 
          ? 'maintenance' 
          : 'available';
      
      if (status === 'occupied') {
        occupiedCount++;
      }
      
      beds.push({
        id: `${dormitory.id}-bed-${bedIndex}`,
        bedNumber,
        bedType,
        status,
        dormitoryId: dormitory.id,
        dormitoryName: dormitory.name,
        building: dormitory.building,
        floor: dormitory.floor,
        room: dormitory.room,
        position: {
          row,
          col,
        },
      });
      
      bedIndex++;
      if (bedIndex > dormitory.capacity) break;
    }
    
    if (bedIndex > dormitory.capacity) break;
  }
  
  return beds;
}

/**
 * 创建床位布局
 */
export function createBedLayout(dormitory: DormitoryData, beds: Bed[]): BedLayout {
  // 计算布局尺寸
  const maxRow = Math.max(...beds.map(b => b.position?.row || 0), 0);
  const maxCol = Math.max(...beds.map(b => b.position?.col || 0), 0);
  
  return {
    dormitoryId: dormitory.id,
    dormitoryName: dormitory.name,
    building: dormitory.building,
    floor: dormitory.floor,
    room: dormitory.room,
    beds,
    layout: {
      rows: maxRow || 2,
      cols: maxCol || 4,
      bedPositions: beds.reduce((acc, bed) => {
        if (bed.position) {
          acc[bed.id] = bed.position;
        }
        return acc;
      }, {} as Record<string, { row: number; col: number }>),
    },
  };
}

/**
 * 按楼栋和宿舍筛选床位
 */
export function filterBedsByOptions(
  beds: Bed[],
  options: {
    building?: string;
    floor?: number;
    dormitoryId?: string;
    bedType?: BedType;
  }
): Bed[] {
  return beds.filter((bed) => {
    if (options.building && bed.building !== options.building) return false;
    if (options.floor !== undefined && bed.floor !== options.floor) return false;
    if (options.dormitoryId && bed.dormitoryId !== options.dormitoryId) return false;
    if (options.bedType && bed.bedType !== options.bedType) return false;
    return true;
  });
}

/**
 * 获取床位类型标签
 */
export function getBedTypeLabel(bedType: BedType): string {
  const labels: Record<BedType, string> = {
    upper: '上铺',
    lower: '下铺',
    single: '单床',
    double: '双床',
  };
  return labels[bedType] || bedType;
}

/**
 * 获取床位状态标签
 */
export function getBedStatusLabel(status: BedStatus): string {
  const labels: Record<BedStatus, string> = {
    available: '可用',
    occupied: '已占用',
    selected: '已选择',
    maintenance: '维护中',
    reserved: '已预订',
  };
  return labels[status] || status;
}

/**
 * 获取床位状态颜色
 */
export function getBedStatusColor(status: BedStatus): string {
  const colors: Record<BedStatus, string> = {
    available: '#52c41a', // 绿色
    occupied: '#ff4d4f', // 红色
    selected: '#1890ff', // 蓝色
    maintenance: '#faad14', // 橙色
    reserved: '#722ed1', // 紫色
  };
  return colors[status] || '#d9d9d9';
}
