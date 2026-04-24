const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 18010;
const HOST = '0.0.0.0'; // 监听所有网络接口

// 中间件
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(bodyParser.text());

// 日志中间件
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    if (req.body && Object.keys(req.body).length > 0) {
        console.log(`  Body:`, req.body);
    }
    if (req.query && Object.keys(req.query).length > 0) {
        console.log(`  Query:`, req.query);
    }
    next();
});

// ==================== MSDU SDK 接口 ====================

// 1. 查询接口 - 用于查询水印策略、权限等
app.post('/securedoc/clientInterface/clientQuery.do', (req, res) => {
    const method = req.body.method || req.query.method || '';
    console.log(`  → 查询请求: ${method}`);
    console.log(`    参数: ${JSON.stringify(req.body)}`);

    let responseData = {};

    switch(method) {
        case 'queryAppScreenshotPolicy':
        case 'queryAppScreenPolicy':
            // 查询截图策略
            responseData = {
                successful: true,
                error: '',
                screenshotPolicy: {
                    allowScreenshot: true,
                    allowScreenRecord: true
                },
                data: {
                    method: method,
                    timestamp: Date.now()
                }
            };
            break;

        case 'queryMslSsPolicy':
        case 'queryMslPolicy':
        case 'queryMslSs':
            // 查询MslSS策略 - 加密/解密权限策略
            responseData = {
                successful: true,
                error: '',
                policy: {
                    allowEncrypt: true,
                    allowDecrypt: true,
                    allowView: true,
                    allowScreenshot: true
                },
                mslPolicy: {
                    allowEncrypt: true,
                    allowDecrypt: true,
                    allowView: true,
                    allowScreenshot: true
                },
                data: {
                    method: method,
                    timestamp: Date.now()
                }
            };
            break;

        case 'queryMslWmPolicy':
            // 查询Msl水印策略 - 需要包含所有策略
            responseData = {
                successful: true,
                error: '',
                watermarkPolicy: {
                    enabled: true,
                    text: '${userId}',
                    fontSize: 14,
                    color: '#FF0000',
                    opacity: 0.3,
                    position: 'CENTER'
                },
                wmPolicy: {
                    enable: true,
                    watermarkText: '${userId}',
                    fontSize: 14,
                    fontColor: '#FF0000',
                    alpha: 0.3
                },
                screenshotPolicy: {
                    allowScreenshot: true,
                    allowScreenRecord: true
                },
                policy: {
                    allowEncrypt: true,
                    allowDecrypt: true,
                    allowView: true,
                    allowScreenshot: true
                },
                mslPolicy: {
                    allowEncrypt: true,
                    allowDecrypt: true,
                    allowView: true,
                    allowScreenshot: true
                },
                data: {
                    method: method,
                    timestamp: Date.now()
                }
            };
            break;

        case 'queryAppWaterMarkPolicy':
            // 查询应用水印策略 - 需要包含所有策略以满足SDK检查
            responseData = {
                successful: true,
                error: '',
                watermarkPolicy: {
                    enabled: true,
                    text: '${userId}',
                    fontSize: 14,
                    color: '#FF0000',
                    opacity: 0.3,
                    position: 'CENTER'
                },
                wmPolicy: {
                    enable: true,
                    watermarkText: '${userId}',
                    fontSize: 14,
                    fontColor: '#FF0000',
                    alpha: 0.3
                },
                screenshotPolicy: {
                    allowScreenshot: true,
                    allowScreenRecord: true
                },
                policy: {
                    allowEncrypt: true,
                    allowDecrypt: true,
                    allowView: true,
                    allowScreenshot: true
                },
                mslPolicy: {
                    allowEncrypt: true,
                    allowDecrypt: true,
                    allowView: true,
                    allowScreenshot: true
                },
                data: {
                    method: method,
                    timestamp: Date.now()
                }
            };
            break;

        default:
            // 通用查询响应
            console.log(`    未匹配的查询: ${method}，返回通用响应`);
            responseData = {
                successful: true,
                error: '',
                data: {
                    method: method,
                    timestamp: Date.now()
                }
            };
    }

    console.log(`    响应: ${JSON.stringify(responseData)}`);
    res.json(responseData);
});

// 2. 信息接收接口 - 用于文档发放、日志上报等
app.post('/securedoc/clientInterface/clientInfoRecv.do', (req, res) => {
    const method = req.body.method || req.query.method || '';
    console.log(`  → 信息接收请求: ${method}`);
    console.log(`    参数: ${JSON.stringify(req.body)}`);

    let responseData = {};

    switch (method) {
        case 'send_log':
        case 'logReport':
            // 日志上报
            responseData = {
                successful: true,
                error: '',
                message: '日志已接收'
            };
            break;

        case 'issueDoc':
        case 'docIssue':
            // 文档发放 - 关键接口！
            const issueId = 'DOC_' + Date.now();
            console.log(`    生成文档ID: ${issueId}`);
            responseData = {
                successful: true,
                error: '',
                issueId: issueId,
                docId: issueId,
                message: '文档发放成功',
                result: {
                    issueId: issueId,
                    status: 'success'
                }
            };
            break;

        default:
            // 通用响应
            console.log(`    未匹配的操作: ${method}，返回通用响应`);
            responseData = {
                successful: true,
                error: '',
                data: {
                    method: method,
                    timestamp: Date.now()
                }
            };
    }

    console.log(`    响应: ${JSON.stringify(responseData)}`);
    res.json(responseData);
});

// 3. 数据接收接口 - 用于其他数据操作
app.post('/securedoc/nodedata/dataReceive.do', (req, res) => {
    console.log('  → 处理数据接收请求');

    const method = req.body.method || req.query.method || '';
    console.log(`  操作方法: ${method}`);

    // 通用响应
    const responseData = {
        successful: true,
        error: '',
        message: '数据已接收',
        timestamp: Date.now()
    };

    res.json(responseData);
    console.log('  ← 返回响应');
});

// 4. 登录接口
app.post('/securedoc/clientInterface/clientLogin.do', (req, res) => {
    console.log('  → 处理登录请求');
    console.log(`  企业代码: ${req.body.deptId || 'test2'}`);
    console.log(`  用户ID: ${req.body.userId || 'test_user'}`);

    const responseData = {
        successful: true,
        error: '',
        ticket: 'TICKET_' + Date.now(),
        message: '登录成功'
    };

    res.json(responseData);
    console.log('  ← 返回票据');
});

// ==================== 健康检查 ====================

app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        server: 'MSDU Mock Server',
        port: PORT,
        timestamp: new Date().toISOString()
    });
});

// 根路径
app.get('/', (req, res) => {
    res.send(`
╔═════════════════════════════════════════════════════╗
║   MSDU SDK Mock Server                              ║
║   商密卡模拟服务器                                    ║
╚═════════════════════════════════════════════════════╝

端口: ${PORT}
地址: http://10.9.6.44:${PORT}

支持的API:
  POST /securedoc/clientInterface/clientQuery.do        - 查询接口
  POST /securedoc/clientInterface/clientInfoRecv.do     - 信息接收
  POST /securedoc/nodedata/dataReceive.do               - 数据接收
  POST /securedoc/clientInterface/clientLogin.do       - 登录
  GET  /health                                          - 健康检查

状态: 运行中
    `);
});

// 404处理
app.use((req, res) => {
    console.log(`[404] ${req.method} ${req.url}`);
    res.status(404).json({
        successful: false,
        error: '接口不存在',
        path: req.url,
        method: req.method
    });
});

// 错误处理
app.use((err, req, res, next) => {
    console.error('[ERROR]', err);
    res.status(500).json({
        successful: false,
        error: err.message,
        stack: err.stack
    });
});

// 启动服务器
app.listen(PORT, HOST, () => {
    console.log(`
╔═════════════════════════════════════════════════════╗
║   MSDU Mock Server 已启动                            ║
╚═════════════════════════════════════════════════════╝
监听地址: http://0.0.0.0:${PORT}
本地访问: http://localhost:${PORT}
网络访问: http://10.9.6.44:${PORT}

支持的API:
  • POST /securedoc/clientInterface/clientQuery.do
  • POST /securedoc/clientInterface/clientInfoRecv.do
  • POST /securedoc/nodedata/dataReceive.do
  • POST /securedoc/clientInterface/clientLogin.do
  • GET  /health

等待SDK连接...
    `);
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n正在关闭服务器...');
    process.exit(0);
});
