/**
 * 筛选器组件
 */

import React, { useState, useEffect } from 'react';
import { Form, Select, Input, Button, Space } from 'antd';
import { useFilter } from '../hooks/useFilter';
import type { DormitoryData, FilterOptions } from '../types';

interface FiltersProps {
  data: DormitoryData[];
  onFilterChange?: () => void;
}

export const Filters: React.FC<FiltersProps> = ({ data, onFilterChange }) => {
  const { filters, updateFilter, clearFilters, hasActiveFilters } = useFilter(data);
  const [form] = Form.useForm();

  const buildings = Array.from(new Set(data.map((d) => d.building)));
  const statuses = [
    { label: '可用', value: 'available' },
    { label: '已满', value: 'full' },
    { label: '维护中', value: 'maintenance' },
  ];

  const handleFilterChange = (key: keyof FilterOptions, value: any) => {
    updateFilter(key, value);
    onFilterChange?.();
  };

  const handleClear = () => {
    form.resetFields();
    clearFilters();
    onFilterChange?.();
  };

  return (
    <Form form={form} layout="inline">
      <Form.Item label="楼栋">
        <Select
          style={{ width: 150 }}
          placeholder="选择楼栋"
          allowClear
          value={filters.building?.[0]}
          onChange={(value) => handleFilterChange('building', value ? [value] : undefined)}
        >
          {buildings.map((building) => (
            <Select.Option key={building} value={building}>
              {building}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item label="状态">
        <Select
          style={{ width: 150 }}
          placeholder="选择状态"
          allowClear
          value={filters.status?.[0]}
          onChange={(value) => handleFilterChange('status', value ? [value] : undefined)}
        >
          {statuses.map((status) => (
            <Select.Option key={status.value} value={status.value}>
              {status.label}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item>
        <Space>
          <Button onClick={handleClear} disabled={!hasActiveFilters}>
            清除筛选
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};
