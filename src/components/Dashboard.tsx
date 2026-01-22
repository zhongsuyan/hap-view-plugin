/**
 * 主仪表板组件
 */

import React, { useState } from 'react';
import { Layout, Card, Row, Col, Spin, Alert, Button, Tabs } from 'antd';
import { useHAPData } from '../hooks/useHAPData';
import { StatisticsCards } from './StatisticsCards';
import { DataTable } from './DataTable';
import { Charts } from './Charts';
import { Filters } from './Filters';
import { BedSelection } from './BedSelection';
import type { HAPConfig, ViewPluginProps } from '../types';
import '../styles/index.css';

const { Content } = Layout;

export const Dashboard: React.FC<ViewPluginProps> = ({ config, filters }) => {
  const { data, loading, error, refresh } = useHAPData(config, {
    autoRefresh: true,
    refreshInterval: 30000,
    filters,
  });
  const [selectedBeds, setSelectedBeds] = useState<any[]>([]);

  if (error) {
    return (
      <Alert
        message="加载失败"
        description={error.message}
        type="error"
        showIcon
        action={
          <Button onClick={refresh} style={{ marginLeft: 16 }}>
            重试
          </Button>
        }
      />
    );
  }

  const tabItems = [
    {
      key: 'overview',
      label: '数据概览',
      children: (
        <Row gutter={[16, 16]}>
          {/* 筛选器 */}
          <Col span={24}>
            <Card title="筛选条件">
              <Filters data={data} onFilterChange={refresh} />
            </Card>
          </Col>

          {/* 统计卡片 */}
          <Col span={24}>
            <StatisticsCards data={data} />
          </Col>

          {/* 图表 */}
          <Col span={24}>
            <Card title="数据可视化">
              <Charts data={data} />
            </Card>
          </Col>

          {/* 数据表格 */}
          <Col span={24}>
            <Card title="宿舍列表" extra={<Button onClick={refresh}>刷新</Button>}>
              <DataTable data={data} loading={loading} />
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      key: 'bed-selection',
      label: '床位选择',
      children: (
        <BedSelection
          config={config}
          onSelectionChange={(beds) => {
            setSelectedBeds(beds);
            console.log('Selected beds:', beds);
          }}
        />
      ),
    },
  ];

  return (
    <Layout className="hap-dashboard">
      <Content style={{ padding: '24px' }}>
        <Spin spinning={loading} tip="加载中...">
          <Tabs items={tabItems} defaultActiveKey="overview" />
        </Spin>
      </Content>
    </Layout>
  );
};
