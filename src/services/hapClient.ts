/**
 * HAP 客户端服务
 * 用于与 HAP MCP 服务器通信
 */

import axios, { AxiosInstance } from 'axios';
import type { HAPConfig, DormitoryData, Resident } from '../types';

export class HAPClient {
  private axiosInstance: AxiosInstance;
  private config: HAPConfig;

  constructor(config: HAPConfig) {
    this.config = config;
    const baseURL = config.url || 'https://api.mingdao.com/mcp';
    
    this.axiosInstance = axios.create({
      baseURL,
      params: {
        'HAP-Appkey': config.appkey,
        'HAP-Sign': config.sign,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * 发送 JSON-RPC 请求
   */
  private async sendRequest(method: string, params: Record<string, any> = {}) {
    const request = {
      jsonrpc: '2.0',
      id: `req_${Date.now()}_${Math.random()}`,
      method,
      params,
    };

    try {
      const response = await this.axiosInstance.post('', request);
      const { data } = response;

      if (data.error) {
        throw new Error(`HAP API Error: ${data.error.message}`);
      }

      return data.result;
    } catch (error: any) {
      if (error.response?.data?.error) {
        throw new Error(`HAP API Error: ${error.response.data.error.message}`);
      }
      throw new Error(`Request failed: ${error.message}`);
    }
  }

  /**
   * 初始化连接
   */
  async initialize() {
    return this.sendRequest('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: {
        name: 'hap-view-plugin',
        version: '1.0.0',
      },
    });
  }

  /**
   * 获取宿舍列表
   */
  async getDormitories(filters?: Record<string, any>): Promise<DormitoryData[]> {
    const result = await this.sendRequest('tools/call', {
      name: 'get_dormitories',
      arguments: filters || {},
    });
    return result?.data || [];
  }

  /**
   * 获取单个宿舍详情
   */
  async getDormitory(id: string): Promise<DormitoryData> {
    const result = await this.sendRequest('tools/call', {
      name: 'get_dormitory',
      arguments: { id },
    });
    return result?.data;
  }

  /**
   * 获取住户信息
   */
  async getResidents(dormitoryId?: string): Promise<Resident[]> {
    const result = await this.sendRequest('tools/call', {
      name: 'get_residents',
      arguments: dormitoryId ? { dormitory_id: dormitoryId } : {},
    });
    return result?.data || [];
  }

  /**
   * 获取统计数据
   */
  async getStatistics(filters?: Record<string, any>) {
    const result = await this.sendRequest('tools/call', {
      name: 'get_statistics',
      arguments: filters || {},
    });
    return result?.data || {};
  }

  /**
   * 获取可用工具列表
   */
  async listTools() {
    return this.sendRequest('tools/list');
  }

  /**
   * 获取可用资源列表
   */
  async listResources() {
    return this.sendRequest('resources/list');
  }
}
