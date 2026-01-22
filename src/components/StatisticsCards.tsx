/**
 * 统计卡片组件
 */

import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import { HomeOutlined, UserOutlined, CheckCircleOutlined, WarningOutlined } from '@ant-design/icons';
import { calculateStatistics } from '../services/dataTransform';
import type { DormitoryData } from '../types';

interface StatisticsCardsProps {
  data: DormitoryData[];
}

export const StatisticsCards: React.FC<StatisticsCardsProps> = ({ data }) => {
  const stats = calculateStatistics(data);

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="总宿舍数"
            value={stats.total}
            prefix={<HomeOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="总容量"
            value={stats.totalCapacity}
            prefix={<HomeOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="已入住"
            value={stats.totalOccupied}
            prefix={<UserOutlined />}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card>
          <Statistic
            title="入住率"
            value={stats.occupancyRate}
            suffix="%"
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: stats.occupancyRate > 80 ? '#cf1322' : '#3f8600' }}
          />
        </Card>
      </Col>
    </Row>
  );
};
