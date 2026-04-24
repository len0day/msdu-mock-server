# MSDU SDK Mock Server

商密卡模拟服务器，用于测试MSDU SDK的加密、解密功能。

## 快速开始

### 1. 启动服务器

```bash
cd ~/mock-server
node server.js
```

### 2. 测试连接

```bash
# 测试服务器是否正常
curl http://localhost:18010/health

# 测试查询接口
curl -X POST http://localhost:18010/securedoc/clientInterface/clientQuery.do \
  -d "method=queryAppWaterMarkPolicy&loginName=test_user"
```

### 3. 配置应用

服务器地址已配置为 `http://10.9.6.44:18010`

如果Mock服务器运行在本机，需要将Android设备的网络配置为与电脑在同一网段，或者修改应用配置为本地IP。

## 实现细节

| 项目 | 说明 |
|------|------|
| **框架** | Express.js + body-parser |
| **端口** | 18010 |
| **监听地址** | 0.0.0.0 (所有网络接口) |
| **中间件** | cors, bodyParser (urlencoded/json/text) |
| **日志** | 请求时间、URL、body、query 全量记录 |

## API 文档

### 1. 查询接口

**端点**: `POST /securedoc/clientInterface/clientQuery.do`
**Content-Type**: `application/x-www-form-urlencoded`

根据 `method` 参数返回不同策略：

| method 参数 | 响应包含 |
|-------------|---------|
| `queryAppScreenshotPolicy` / `queryAppScreenPolicy` | `screenshotPolicy` |
| `queryMslSsPolicy` / `queryMslPolicy` / `queryMslSs` | `policy`, `mslPolicy` |
| `queryMslWmPolicy` | `watermarkPolicy`, `wmPolicy`, `screenshotPolicy`, `policy`, `mslPolicy` |
| `queryAppWaterMarkPolicy` | 完整策略集合 (含上述所有策略) |

**请求示例**:
```bash
curl -X POST http://localhost:18010/securedoc/clientInterface/clientQuery.do \
  -d "method=queryAppWaterMarkPolicy&loginName=test_user"
```

**响应示例** (`queryAppWaterMarkPolicy`):
```json
{
  "successful": true,
  "error": "",
  "watermarkPolicy": {
    "enabled": true,
    "text": "${userId}",
    "fontSize": 14,
    "color": "#FF0000",
    "opacity": 0.3,
    "position": "CENTER"
  },
  "wmPolicy": {
    "enable": true,
    "watermarkText": "${userId}",
    "fontSize": 14,
    "fontColor": "#FF0000",
    "alpha": 0.3
  },
  "screenshotPolicy": {
    "allowScreenshot": true,
    "allowScreenRecord": true
  },
  "policy": {
    "allowEncrypt": true,
    "allowDecrypt": true,
    "allowView": true,
    "allowScreenshot": true
  },
  "mslPolicy": {
    "allowEncrypt": true,
    "allowDecrypt": true,
    "allowView": true,
    "allowScreenshot": true
  },
  "data": {
    "method": "queryAppWaterMarkPolicy",
    "timestamp": 1745467890123
  }
}
```

**策略字段说明**:

| 字段 | 类型 | 说明 |
|------|------|------|
| `watermarkPolicy` | object | 水印配置 |
| `wmPolicy` | object | 水印策略 (别名) |
| `screenshotPolicy` | object | 截图/录屏策略 |
| `policy` | object | 通用权限策略 |
| `mslPolicy` | object | MSL权限策略 |

### 2. 信息接收接口

**端点**: `POST /securedoc/clientInterface/clientInfoRecv.do`
**Content-Type**: `application/x-www-form-urlencoded`

| method 参数 | 用途 | 响应 |
|-------------|------|------|
| `send_log` / `logReport` | 日志上报 | `{ successful: true, message: "日志已接收" }` |
| `issueDoc` / `docIssue` | 文档发放 | 返回 issueId、docId |

**请求示例** (文档发放):
```bash
curl -X POST http://localhost:18010/securedoc/clientInterface/clientInfoRecv.do \
  -d "method=issueDoc&docName=test.pdf&userId=test_user"
```

**响应示例** (`issueDoc`):
```json
{
  "successful": true,
  "error": "",
  "issueId": "DOC_1745467890123",
  "docId": "DOC_1745467890123",
  "message": "文档发放成功",
  "result": {
    "issueId": "DOC_1745467890123",
    "status": "success"
  }
}
```

### 3. 数据接收接口

**端点**: `POST /securedoc/nodedata/dataReceive.do`

**响应**:
```json
{
  "successful": true,
  "error": "",
  "message": "数据已接收",
  "timestamp": 1745467890123
}
```

### 4. 登录接口

**端点**: `POST /securedoc/clientInterface/clientLogin.do`
**Content-Type**: `application/x-www-form-urlencoded`

**请求参数**:

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `deptId` | 企业代码 | test2 |
| `userId` | 用户ID | test_user |
| `password` | 密码 | (可选) |

**请求示例**:
```bash
curl -X POST http://localhost:18010/securedoc/clientInterface/clientLogin.do \
  -d "deptId=test2&userId=test_user"
```

**响应示例**:
```json
{
  "successful": true,
  "error": "",
  "ticket": "TICKET_1745467890123",
  "message": "登录成功"
}
```

### 5. 健康检查

**端点**: `GET /health`

**响应示例**:
```json
{
  "status": "ok",
  "server": "MSDU Mock Server",
  "port": 18010,
  "timestamp": "2026-04-24T10:30:00.000Z"
}
```

## 网络配置

### 方案1: 使用10.9.6.44地址（需要配置路由）

如果你有权限配置路由，将 `10.9.6.44` 指向运行Mock服务器的电脑。

### 方案2: 修改应用配置（推荐测试用）

如果无法配置路由，可以：

1. 查看电脑的IP地址：
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

2. 修改 `MSDUApplication.java` 中的服务器地址：
```java
config.setBaseUrl("http://你的电脑IP:18010");
```

3. 重新编译安装应用。

## 测试步骤

1. **启动Mock服务器**
   ```bash
   cd ~/mock-server
   node server.js
   ```

2. **确保Android设备和电脑在同一网络**

3. **打开MSDU Demo应用**

4. **执行加密操作**
   - 选择文件
   - 点击"加密文档"
   - 输入密码
   - 点击确定

5. **查看结果**
   - ✅ 加密成功
   - Mock服务器会显示收到的请求

## 常见问题

### Q: 无法连接到服务器？

A: 检查：
- Mock服务器是否正在运行
- Android设备和电脑是否在同一网络
- 防火墙是否阻止18010端口

### Q: 加密仍然失败？

A: 查看Mock服务器日志，确认：
- 是否收到了请求
- 请求参数是否正确
- 响应格式是否正确

### Q: 如何查看详细日志？

A: Mock服务器会在控制台显示：
- 收到的每个请求
- 请求方法和URL
- 请求参数
- 返回的响应

## 停止服务器

按 `Ctrl+C` 停止服务器。