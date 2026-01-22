/**
 * HAP 视图插件入口文件
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { Dashboard } from './components/Dashboard';
import hapConfig from '../config/hap-config.json';
import type { ViewPluginProps } from './types';
import './styles/index.css';

/**
 * 主插件组件
 */
export const HAPViewPlugin: React.FC<ViewPluginProps> = (props) => {
  const config = props.config || hapConfig;
  const { config: _, ...restProps } = props;

  return (
    <ConfigProvider locale={zhCN}>
      <Dashboard config={config} {...restProps} />
    </ConfigProvider>
  );
};

// 如果作为独立应用运行
if (typeof window !== 'undefined' && document.getElementById('root')) {
  const root = ReactDOM.createRoot(document.getElementById('root')!);
  root.render(
    <React.StrictMode>
      <HAPViewPlugin config={hapConfig} />
    </React.StrictMode>
  );
}

export default HAPViewPlugin;
