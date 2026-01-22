/**
 * 床位选择组件 - 类似电影院选座
 */

import React, { useState, useMemo, useCallback } from 'react';
import { Card, Select, Row, Col, Button, Space, Tag, Modal, message } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import type { Bed, BedLayout, BedSelectionOptions, BedType } from '../types';
import {
  generateBedsFromDormitory,
  createBedLayout,
  filterBedsByOptions,
  getBedTypeLabel,
  getBedStatusLabel,
  getBedStatusColor,
} from '../services/bedService';
import { useHAPData } from '../hooks/useHAPData';
import type { HAPConfig } from '../types';
import '../styles/bed-selection.css';

interface BedSelectionProps {
  config: HAPConfig;
  options?: BedSelectionOptions;
  onSelectionChange?: (selectedBeds: Bed[]) => void;
}

export const BedSelection: React.FC<BedSelectionProps> = ({
  config,
  options = {},
  onSelectionChange,
}) => {
  const { data: dormitories, loading } = useHAPData(config);
  const [selectedBuilding, setSelectedBuilding] = useState<string | undefined>(options.building);
  const [selectedFloor, setSelectedFloor] = useState<number | undefined>(options.floor);
  const [selectedDormitoryId, setSelectedDormitoryId] = useState<string | undefined>(
    options.dormitoryId
  );
  const [selectedBedType, setSelectedBedType] = useState<BedType | undefined>(options.bedType);
  const [selectedBeds, setSelectedBeds] = useState<Set<string>>(new Set());
  const [hoveredBed, setHoveredBed] = useState<string | null>(null);

  // 生成所有床位数据
  const allBeds = useMemo(() => {
    if (!dormitories) return [];
    return dormitories.flatMap((dorm) => {
      const beds = generateBedsFromDormitory(dorm);
      return beds;
    });
  }, [dormitories]);

  // 筛选床位
  const filteredBeds = useMemo(() => {
    return filterBedsByOptions(allBeds, {
      building: selectedBuilding,
      floor: selectedFloor,
      dormitoryId: selectedDormitoryId,
      bedType: selectedBedType,
    });
  }, [allBeds, selectedBuilding, selectedFloor, selectedDormitoryId, selectedBedType]);

  // 按宿舍分组床位
  const bedLayouts = useMemo(() => {
    const layouts: BedLayout[] = [];
    const dormMap = new Map<string, Bed[]>();

    filteredBeds.forEach((bed) => {
      if (!dormMap.has(bed.dormitoryId)) {
        dormMap.set(bed.dormitoryId, []);
      }
      dormMap.get(bed.dormitoryId)!.push(bed);
    });

    dormMap.forEach((beds, dormitoryId) => {
      const dormitory = dormitories?.find((d) => d.id === dormitoryId);
      if (dormitory) {
        const layout = createBedLayout(dormitory, beds);
        layouts.push(layout);
      }
    });

    return layouts;
  }, [filteredBeds, dormitories]);

  // 获取唯一值列表
  const buildings = useMemo(
    () => Array.from(new Set(dormitories?.map((d) => d.building) || [])),
    [dormitories]
  );
  const floors = useMemo(
    () => Array.from(new Set(dormitories?.map((d) => d.floor) || [])).sort((a, b) => a - b),
    [dormitories]
  );
  const availableDormitories = useMemo(() => {
    return dormitories?.filter((d) => {
      if (selectedBuilding && d.building !== selectedBuilding) return false;
      if (selectedFloor !== undefined && d.floor !== selectedFloor) return false;
      return true;
    }) || [];
  }, [dormitories, selectedBuilding, selectedFloor]);

  // 处理床位点击
  const handleBedClick = useCallback(
    (bed: Bed) => {
      if (bed.status === 'occupied' || bed.status === 'maintenance') {
        message.warning('该床位不可选择');
        return;
      }

      const newSelected = new Set(selectedBeds);
      const maxSelection = options.maxSelection || (options.allowMultiple ? 10 : 1);

      if (newSelected.has(bed.id)) {
        // 取消选择
        newSelected.delete(bed.id);
      } else {
        // 选择
        if (!options.allowMultiple) {
          newSelected.clear();
        }
        if (newSelected.size >= maxSelection) {
          message.warning(`最多只能选择 ${maxSelection} 个床位`);
          return;
        }
        newSelected.add(bed.id);
      }

      setSelectedBeds(newSelected);
      const selectedBedObjects = filteredBeds.filter((b) => newSelected.has(b.id));
      onSelectionChange?.(selectedBedObjects);
    },
    [selectedBeds, options, filteredBeds, onSelectionChange]
  );

  // 清除选择
  const handleClearSelection = useCallback(() => {
    setSelectedBeds(new Set());
    onSelectionChange?.([]);
  }, [onSelectionChange]);

  // 确认选择
  const handleConfirmSelection = useCallback(() => {
    const selectedBedObjects = filteredBeds.filter((b) => selectedBeds.has(b.id));
    if (selectedBedObjects.length === 0) {
      message.warning('请至少选择一个床位');
      return;
    }

    Modal.success({
      title: '选择成功',
      content: (
        <div>
          <p>已选择 {selectedBedObjects.length} 个床位：</p>
          <ul>
            {selectedBedObjects.map((bed) => (
              <li key={bed.id}>
                {bed.building} {bed.dormitoryName} - {bed.bedNumber} ({getBedTypeLabel(bed.bedType)})
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }, [selectedBeds, filteredBeds]);

  // 渲染单个床位
  const renderBed = (bed: Bed, layout: BedLayout) => {
    const isSelected = selectedBeds.has(bed.id);
    const isHovered = hoveredBed === bed.id;
    const statusColor = getBedStatusColor(bed.status);
    const isClickable = bed.status === 'available' || bed.status === 'reserved' || isSelected;

    return (
      <div
        key={bed.id}
        className={`bed-item ${isSelected ? 'selected' : ''} ${isHovered ? 'hovered' : ''} ${
          !isClickable ? 'disabled' : ''
        } bed-type-${bed.bedType}`}
        style={{
          backgroundColor: isSelected 
            ? '#1890ff' 
            : bed.status === 'available' 
            ? statusColor 
            : statusColor,
          opacity: bed.status === 'occupied' || bed.status === 'maintenance' ? 0.6 : 1,
          cursor: isClickable ? 'pointer' : 'not-allowed',
          borderLeft: bed.bedType === 'upper' ? '4px solid #722ed1' : '4px solid #52c41a',
        }}
        onClick={() => handleBedClick(bed)}
        onMouseEnter={() => setHoveredBed(bed.id)}
        onMouseLeave={() => setHoveredBed(null)}
        title={`${bed.bedNumber} - ${getBedTypeLabel(bed.bedType)} - ${getBedStatusLabel(bed.status)}`}
      >
        <div className="bed-number">{bed.bedNumber}</div>
        <div className="bed-type">{getBedTypeLabel(bed.bedType)}</div>
        {isSelected && <CheckOutlined className="bed-check-icon" />}
        {bed.status === 'occupied' && <CloseOutlined className="bed-close-icon" />}
      </div>
    );
  };

  // 渲染床位布局
  const renderBedLayout = (layout: BedLayout) => {
    const { beds, layout: layoutConfig } = layout;
    
    // 按位置排序床位
    const sortedBeds = [...beds].sort((a, b) => {
      const posA = a.position || { row: 0, col: 0 };
      const posB = b.position || { row: 0, col: 0 };
      if (posA.row !== posB.row) return posA.row - posB.row;
      return posA.col - posB.col;
    });

    // 按行分组床位
    const bedsByRow = new Map<number, Bed[]>();
    sortedBeds.forEach((bed) => {
      const row = bed.position?.row || 1;
      if (!bedsByRow.has(row)) {
        bedsByRow.set(row, []);
      }
      bedsByRow.get(row)!.push(bed);
    });

    const gridStyle: React.CSSProperties = {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      padding: '16px',
    };

    return (
      <Card
        key={layout.dormitoryId}
        title={
          <Space>
            <span>{layout.building}</span>
            <span>{layout.dormitoryName}</span>
            <Tag>{layout.room}</Tag>
            <Tag>{layout.floor} 层</Tag>
          </Space>
        }
        style={{ marginBottom: 16 }}
      >
        <div style={gridStyle}>
          {Array.from(bedsByRow.entries()).map(([row, rowBeds]) => (
            <div
              key={row}
              className="bed-row"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${layoutConfig.cols}, 1fr)`,
                gap: '8px',
              }}
            >
              {rowBeds.map((bed) => renderBed(bed, layout))}
            </div>
          ))}
        </div>
        <div className="bed-legend" style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Space wrap>
            <span style={{ fontWeight: 500 }}>图例：</span>
            <Tag color="#52c41a">🟢 可用</Tag>
            <Tag color="#ff4d4f">🔴 已占用</Tag>
            <Tag color="#1890ff">🔵 已选择</Tag>
            <Tag color="#faad14">🟠 维护中</Tag>
            <Tag color="#722ed1">🟣 已预订</Tag>
            <span style={{ marginLeft: 8, color: '#8c8c8c' }}>
              💡 提示：紫色边框=上铺，绿色边框=下铺
            </span>
          </Space>
        </div>
      </Card>
    );
  };

  return (
    <div className="bed-selection-container">
      <Card
        title="床位选择"
        extra={
          <Space>
            <span>已选择: {selectedBeds.size}</span>
            <Button size="small" onClick={handleClearSelection}>
              清除选择
            </Button>
            <Button type="primary" size="small" onClick={handleConfirmSelection}>
              确认选择
            </Button>
          </Space>
        }
      >
        {/* 筛选器 */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="选择楼栋"
              allowClear
              value={selectedBuilding}
              onChange={setSelectedBuilding}
            >
              {buildings.map((building) => (
                <Select.Option key={building} value={building}>
                  {building}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="选择楼层"
              allowClear
              value={selectedFloor}
              onChange={setSelectedFloor}
            >
              {floors.map((floor) => (
                <Select.Option key={floor} value={floor}>
                  {floor} 层
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="选择宿舍"
              allowClear
              value={selectedDormitoryId}
              onChange={setSelectedDormitoryId}
            >
              {availableDormitories.map((dorm) => (
                <Select.Option key={dorm.id} value={dorm.id}>
                  {dorm.name} ({dorm.room})
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              style={{ width: '100%' }}
              placeholder="选择床位类型"
              allowClear
              value={selectedBedType}
              onChange={setSelectedBedType}
            >
              <Select.Option value="upper">上铺</Select.Option>
              <Select.Option value="lower">下铺</Select.Option>
              <Select.Option value="single">单床</Select.Option>
              <Select.Option value="double">双床</Select.Option>
            </Select>
          </Col>
        </Row>

        {/* 床位布局 */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>加载中...</div>
        ) : bedLayouts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
            暂无数据，请调整筛选条件
          </div>
        ) : (
          <div className="bed-layouts">
            {bedLayouts.map((layout) => renderBedLayout(layout))}
          </div>
        )}
      </Card>
    </div>
  );
};
