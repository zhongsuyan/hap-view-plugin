#!/usr/bin/env node

/**
 * HAP 视图插件发布脚本
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function exec(command, options = {}) {
  try {
    return execSync(command, { 
      stdio: 'inherit', 
      encoding: 'utf8',
      ...options 
    });
  } catch (error) {
    log(`错误: ${error.message}`, 'red');
    process.exit(1);
  }
}

function checkFile(file) {
  if (!fs.existsSync(file)) {
    log(`错误: 未找到文件 ${file}`, 'red');
    process.exit(1);
  }
}

// 主函数
async function main() {
  log('🚀 开始发布流程...', 'green');
  log('');

  // 检查 package.json
  checkFile('package.json');
  
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  log(`包名: ${packageJson.name}`, 'blue');
  log(`版本: ${packageJson.version}`, 'blue');
  log('');

  // 步骤 1: 类型检查
  log('[1/5] 运行类型检查...', 'yellow');
  exec('npm run type-check');
  log('✓ 类型检查通过', 'green');
  log('');

  // 步骤 2: Lint 检查
  log('[2/5] 运行 Lint 检查...', 'yellow');
  try {
    exec('npm run lint');
    log('✓ Lint 检查通过', 'green');
  } catch (error) {
    log('⚠ Lint 检查有警告，继续...', 'yellow');
  }
  log('');

  // 步骤 3: 构建
  log('[3/5] 构建生产版本...', 'yellow');
  exec('npm run build:prod');
  
  // 检查构建产物
  if (!fs.existsSync('dist')) {
    log('错误: dist 目录不存在', 'red');
    process.exit(1);
  }
  log('✓ 构建成功', 'green');
  log('');

  // 步骤 4: 检查发布内容
  log('[4/5] 检查发布内容...', 'yellow');
  exec('npm pack --dry-run');
  log('');

  // 步骤 5: 发布提示
  log('[5/5] 准备发布...', 'yellow');
  log('');
  log('注意：发布前请确保：', 'yellow');
  log('1. 已登录 npm (运行: npm login)', 'yellow');
  log('2. 包名未被占用', 'yellow');
  log('3. 版本号已更新', 'yellow');
  log('');

  // 检查是否已登录
  try {
    execSync('npm whoami', { stdio: 'pipe' });
    log('✓ 已登录 npm', 'green');
  } catch (error) {
    log('⚠ 未检测到 npm 登录，请先运行: npm login', 'yellow');
  }
  log('');

  // 确认发布
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.question('确认发布到 npm? (y/n) ', (answer) => {
    if (answer.toLowerCase() !== 'y') {
      log('已取消发布', 'yellow');
      rl.close();
      process.exit(0);
    }

    rl.close();

    // 发布
    log('正在发布到 npm...', 'yellow');
    try {
      exec('npm publish');
      log('');
      log('✅ 发布成功!', 'green');
      log(`版本: ${packageJson.version}`, 'blue');
      log(`包名: ${packageJson.name}`, 'blue');
      log(`查看: https://www.npmjs.com/package/${packageJson.name}`, 'blue');
      log('');
      log('🎉 发布流程完成!', 'green');
    } catch (error) {
      log('发布失败，请检查错误信息', 'red');
      log('常见问题：', 'yellow');
      log('1. 包名已被占用 - 使用作用域包名或更换包名', 'yellow');
      log('2. 未登录 - 运行 npm login', 'yellow');
      log('3. 权限不足 - 检查 npm 账户权限', 'yellow');
      process.exit(1);
    }
  });
}

main().catch((error) => {
  log(`发生错误: ${error.message}`, 'red');
  process.exit(1);
});
