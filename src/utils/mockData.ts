/**
 * 模拟数据工具 - 用于开发和测试
 */

import type { DormitoryData } from '../types';

/**
 * 生成模拟宿舍数据
 */
export function generateMockDormitories(): DormitoryData[] {
  const buildings = ['A栋', 'B栋', 'C栋'];
  const floors = [1, 2, 3, 4, 5];
  const mockDormitories: DormitoryData[] = [];

  buildings.forEach((building, buildingIndex) => {
    floors.forEach((floor) => {
      // 每层3-5个宿舍
      const roomsPerFloor = 3 + Math.floor(Math.random() * 3);
      
      for (let room = 1; room <= roomsPerFloor; room++) {
        const capacity = 4 + Math.floor(Math.random() * 4) * 2; // 4, 6, 8, 10
        const occupied = Math.floor(Math.random() * (capacity + 1));
        const statuses: Array<'available' | 'full' | 'maintenance'> = ['available', 'full', 'maintenance'];
        const status = occupied === capacity ? 'full' : occupied === 0 && Math.random() > 0.8 ? 'maintenance' : 'available';

        mockDormitories.push({
          id: `${building}-${floor}-${room}`,
          name: `${building}${floor}${String(room).padStart(2, '0')}室`,
          building,
          floor,
          room: `${room}${String(room).padStart(2, '0')}`,
          capacity,
          occupied,
          status,
        });
      }
    });
  });

  return mockDormitories;
}
