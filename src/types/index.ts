/**
 * HAP 视图插件类型定义
 */

export interface HAPConfig {
  appkey: string;
  sign: string;
  url?: string;
}

export interface DormitoryData {
  id: string;
  name: string;
  building: string;
  floor: number;
  room: string;
  capacity: number;
  occupied: number;
  status: 'available' | 'full' | 'maintenance';
  residents?: Resident[];
}

export interface Resident {
  id: string;
  name: string;
  phone: string;
  email?: string;
  checkInDate: string;
  checkOutDate?: string;
  status: 'active' | 'inactive';
}

export interface ViewPluginProps {
  config: HAPConfig;
  dataSource?: string;
  filters?: Record<string, any>;
  onDataChange?: (data: any) => void;
}

export interface FilterOptions {
  building?: string[];
  floor?: number[];
  status?: string[];
  dateRange?: [string, string];
}

export interface ChartData {
  name: string;
  value: number;
  [key: string]: any;
}

export interface TableColumn {
  key: string;
  title: string;
  dataIndex: string;
  width?: number;
  sorter?: boolean;
  filterable?: boolean;
  render?: (value: any, record: any) => React.ReactNode;
}

// 导出床位相关类型
export * from './bed';
