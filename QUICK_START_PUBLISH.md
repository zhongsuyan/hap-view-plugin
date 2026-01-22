# 快速发布指南

## 一键发布（推荐）

### Windows (PowerShell)

```powershell
.\scripts\publish.ps1
```

### Linux/Mac (Bash)

```bash
chmod +x scripts/publish.sh
./scripts/publish.sh
```

## 手动发布步骤

### 1. 安装依赖（如果还没有）

```bash
npm install
```

### 2. 运行检查

```bash
# Lint 检查
npm run lint

# 类型检查
npm run type-check
```

### 3. 构建

```bash
npm run build:prod
```

### 4. 登录 npm（首次发布）

```bash
npm login
```

### 5. 发布

```bash
npm publish
```

## 发布前检查清单

- [ ] 代码已通过 lint 检查
- [ ] 类型检查通过
- [ ] 构建成功
- [ ] 版本号已更新（如需要）
- [ ] CHANGELOG.md 已更新
- [ ] 已登录 npm

## 常见问题

### 包名已存在

如果 `hap-view-plugin` 已被占用，可以：

1. 使用作用域包名（推荐）：
   ```json
   {
     "name": "@your-username/hap-view-plugin"
   }
   ```

2. 更换包名

### 权限问题

确保：
- 已登录正确的 npm 账户
- 有发布权限

### 构建失败

检查：
- Node.js 版本 >= 16
- 所有依赖已安装
- TypeScript 配置正确

## 发布后

1. 验证发布：
   ```bash
   npm view hap-view-plugin
   ```

2. 创建 Git Tag：
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

3. 在 GitHub 创建 Release

## 需要帮助？

查看 [PUBLISH.md](./PUBLISH.md) 获取详细说明。
