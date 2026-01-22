# 发布指南

本文档说明如何发布 HAP 视图插件。

## 发布前准备

### 1. 检查清单

- [ ] 代码已通过 lint 检查：`npm run lint`
- [ ] 类型检查通过：`npm run type-check`
- [ ] 构建成功：`npm run build`
- [ ] 测试通过（如果有测试）
- [ ] 更新版本号（如需要）
- [ ] 更新 CHANGELOG.md
- [ ] 更新 README.md（如需要）

### 2. 版本号管理

遵循 [语义化版本](https://semver.org/) 规范：

- **主版本号（MAJOR）**：不兼容的 API 修改
- **次版本号（MINOR）**：向下兼容的功能性新增
- **修订号（PATCH）**：向下兼容的问题修正

更新版本号：

```bash
# 使用 npm version 命令自动更新
npm version patch   # 1.0.0 -> 1.0.1
npm version minor   # 1.0.0 -> 1.1.0
npm version major   # 1.0.0 -> 2.0.0
```

## 发布到 npm

### 1. 登录 npm

```bash
npm login
```

输入您的 npm 用户名、密码和邮箱。

### 2. 检查发布信息

```bash
# 查看将要发布的内容
npm pack --dry-run

# 查看包信息
npm view hap-view-plugin
```

### 3. 构建生产版本

```bash
npm run build:prod
```

这将：
- 运行类型检查
- 构建生产版本
- 生成类型定义文件
- 压缩和优化代码

### 4. 发布

```bash
# 发布到 npm
npm publish

# 如果包名已存在，使用作用域发布
npm publish --access public
```

### 5. 验证发布

```bash
# 检查包是否已发布
npm view hap-view-plugin

# 测试安装
npm install hap-view-plugin
```

## 发布到其他平台

### 发布到 GitHub Packages

1. 创建 `.npmrc` 文件：

```
@your-username:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=YOUR_TOKEN
```

2. 更新 `package.json`：

```json
{
  "name": "@your-username/hap-view-plugin",
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}
```

3. 发布：

```bash
npm publish
```

### 发布到私有 npm 仓库

1. 配置 `.npmrc`：

```
registry=https://your-private-npm-registry.com
//your-private-npm-registry.com/:_authToken=YOUR_TOKEN
```

2. 发布：

```bash
npm publish
```

## 发布检查清单

### 代码质量
- [ ] 所有代码已通过 lint 检查
- [ ] 类型定义完整
- [ ] 没有控制台错误或警告
- [ ] 代码已格式化

### 构建产物
- [ ] `dist/` 目录包含所有必要文件
- [ ] 类型定义文件（`.d.ts`）已生成
- [ ] 源代码映射文件（`.map`）已生成
- [ ] CSS 文件已包含

### 文档
- [ ] README.md 已更新
- [ ] CHANGELOG.md 已更新
- [ ] API 文档完整
- [ ] 使用示例清晰

### 配置
- [ ] package.json 信息正确
- [ ] 版本号已更新
- [ ] 依赖版本已锁定
- [ ] .npmignore 配置正确

## 发布后

### 1. 创建 Git Tag

```bash
git tag v1.0.0
git push origin v1.0.0
```

### 2. 创建 Release

在 GitHub/GitLab 上创建 Release，包含：
- 版本号
- 更新说明
- 下载链接

### 3. 通知用户

- 更新文档网站
- 发送更新通知（如适用）
- 更新相关文档

## 常见问题

### 发布失败：包名已存在

如果包名已被占用，可以：
1. 使用作用域包名：`@your-username/hap-view-plugin`
2. 更换包名
3. 联系包名所有者

### 发布失败：权限不足

确保：
1. 已登录正确的 npm 账户
2. 有发布权限
3. 包名未被占用

### 构建失败

检查：
1. TypeScript 配置是否正确
2. 依赖是否完整
3. 代码是否有错误

## 回滚发布

如果发布有问题，可以：

1. 撤销发布（24小时内）：

```bash
npm unpublish hap-view-plugin@1.0.0
```

2. 发布修复版本：

```bash
npm version patch
npm publish
```

## 自动化发布

可以使用 GitHub Actions 等 CI/CD 工具自动化发布流程。

示例 GitHub Actions 配置：

```yaml
name: Publish

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          registry-url: 'https://registry.npmjs.org'
      - run: npm ci
      - run: npm run build:prod
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{secrets.NPM_TOKEN}}
```
