/**
 * 图表组件
 */

import React from 'react';
import { Row, Col } from 'antd';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  transformDormitoryToChartData,
  transformOccupancyData,
  groupByBuilding,
} from '../services/dataTransform';
import type { DormitoryData } from '../types';

interface ChartsProps {
  data: DormitoryData[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const Charts: React.FC<ChartsProps> = ({ data }) => {
  const statusData = transformDormitoryToChartData(data);
  const occupancyData = transformOccupancyData(data).slice(0, 10); // 只显示前10个
  const buildingData = Object.entries(groupByBuilding(data)).map(([name, dorms]) => ({
    name,
    count: dorms.length,
    totalCapacity: dorms.reduce((sum, d) => sum + d.capacity, 0),
    totalOccupied: dorms.reduce((sum, d) => sum + d.occupied, 0),
  }));

  return (
    <Row gutter={[16, 16]}>
      {/* 状态分布饼图 */}
      <Col xs={24} md={12}>
        <div style={{ height: 300 }}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>宿舍状态分布</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Col>

      {/* 入住率柱状图 */}
      <Col xs={24} md={12}>
        <div style={{ height: 300 }}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>入住率排行（Top 10）</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={occupancyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Col>

      {/* 楼栋统计 */}
      <Col xs={24}>
        <div style={{ height: 300 }}>
          <h3 style={{ textAlign: 'center', marginBottom: 16 }}>楼栋统计</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buildingData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="count" fill="#8884d8" name="宿舍数" />
              <Bar yAxisId="right" dataKey="totalCapacity" fill="#82ca9d" name="总容量" />
              <Bar yAxisId="right" dataKey="totalOccupied" fill="#ffc658" name="已入住" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Col>
    </Row>
  );
};
