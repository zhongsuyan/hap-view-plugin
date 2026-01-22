/**
 * 床位相关类型定义
 */

export type BedType = 'upper' | 'lower' | 'single' | 'double';
export type BedStatus = 'available' | 'occupied' | 'selected' | 'maintenance' | 'reserved';

export interface Bed {
  id: string;
  bedNumber: string; // 床位号，如 "1-1" 表示1号床下铺
  bedType: BedType;
  status: BedStatus;
  dormitoryId: string;
  dormitoryName: string;
  building: string;
  floor: number;
  room: string;
  residentId?: string;
  residentName?: string;
  position?: {
    row: number; // 行位置（用于布局）
    col: number; // 列位置（用于布局）
  };
}

export interface BedLayout {
  dormitoryId: string;
  dormitoryName: string;
  building: string;
  floor: number;
  room: string;
  beds: Bed[];
  layout: {
    rows: number;
    cols: number;
    bedPositions: Record<string, { row: number; col: number }>;
  };
}

export interface BedSelectionOptions {
  building?: string;
  floor?: number;
  dormitoryId?: string;
  bedType?: BedType;
  allowMultiple?: boolean; // 是否允许多选
  maxSelection?: number; // 最大选择数量
}

export interface BedSelectionResult {
  selectedBeds: Bed[];
  totalCount: number;
}
