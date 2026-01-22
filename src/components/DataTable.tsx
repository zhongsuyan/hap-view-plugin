/**
 * 数据表格组件
 */

import React from 'react';
import { Table, Tag, Space } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { DormitoryData } from '../types';

interface DataTableProps {
  data: DormitoryData[];
  loading?: boolean;
}

export const DataTable: React.FC<DataTableProps> = ({ data, loading }) => {
  const columns: ColumnsType<DormitoryData> = [
    {
      title: '宿舍名称',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: '楼栋',
      dataIndex: 'building',
      key: 'building',
      filters: Array.from(new Set(data.map((d) => d.building))).map((b) => ({
        text: b,
        value: b,
      })),
      onFilter: (value, record) => record.building === value,
    },
    {
      title: '楼层',
      dataIndex: 'floor',
      key: 'floor',
      sorter: (a, b) => a.floor - b.floor,
    },
    {
      title: '房间号',
      dataIndex: 'room',
      key: 'room',
    },
    {
      title: '容量',
      dataIndex: 'capacity',
      key: 'capacity',
      sorter: (a, b) => a.capacity - b.capacity,
    },
    {
      title: '已入住',
      dataIndex: 'occupied',
      key: 'occupied',
      sorter: (a, b) => a.occupied - b.occupied,
    },
    {
      title: '入住率',
      key: 'occupancy',
      render: (_, record) => {
        const rate = Math.round((record.occupied / record.capacity) * 100);
        return `${rate}%`;
      },
      sorter: (a, b) => {
        const rateA = (a.occupied / a.capacity) * 100;
        const rateB = (b.occupied / b.capacity) * 100;
        return rateA - rateB;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          available: 'green',
          full: 'red',
          maintenance: 'orange',
        };
        const labelMap: Record<string, string> = {
          available: '可用',
          full: '已满',
          maintenance: '维护中',
        };
        return <Tag color={colorMap[status]}>{labelMap[status]}</Tag>;
      },
      filters: [
        { text: '可用', value: 'available' },
        { text: '已满', value: 'full' },
        { text: '维护中', value: 'maintenance' },
      ],
      onFilter: (value, record) => record.status === value,
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey="id"
      pagination={{
        pageSize: 10,
        showSizeChanger: true,
        showTotal: (total) => `共 ${total} 条记录`,
      }}
      scroll={{ x: 'max-content' }}
    />
  );
};
