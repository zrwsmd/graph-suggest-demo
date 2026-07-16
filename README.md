# LD/FBD Graph Suggest Demo

这是一个纯前端静态 demo，用来演示 LD/FBD 图形补全多条 suggestions 的交互方式。

## 打开方式

直接用浏览器打开：

```text
E:\bbb\graph-suggest-demo\index.html
```

不需要安装依赖，也不需要启动 dev server。

## 演示内容

当前 demo 模拟用户选中了一个 `a 常开触点(contact-a-001)`，后端返回多条 suggestions：

- 在触点后串联一个常开触点
- 在触点后插入一个 TON 功能块
- 与当前触点并联一个常开触点
- 在回路末尾添加一个线圈

前端默认只在画布上渲染当前激活的一条 ghost preview，避免多条建议同时画出来导致混乱。

## 交互方式

- `左/右方向键`：切换上一条 / 下一条建议
- `Tab / Enter`：接受当前建议
- `Esc`：隐藏当前 ghost preview
- 鼠标 hover 候选列表：切换当前 ghost preview
- 点击候选列表：切换当前 ghost preview

## 当前 suggestion 格式

Demo 已经同步为 `Ide-agent` 当前本地 LD/FBD suggest 的新结构，不再使用旧的 `placement` / `addElement` 字段。

真实返回的 payload 大概长这样：

```json
{
  "schemaVersion": "ide-agent.graph-completion.v1",
  "action": "suggestGraphCompletions",
  "source": "local-rules",
  "segmentId": "segment-demo-1",
  "anchorNodeId": "contact-a-001",
  "anchorNodeVar": "a",
  "suggestions": [
    {
      "id": "local-1",
      "startNodes": ["contact-a-001"],
      "endNodes": ["end-node-line"],
      "position": "behind",
      "serialOrParallel": "serial",
      "text": "在 a 常开触点(contact-a-001) 和结束线(end-node-line) 之间串联一个常开触点",
      "addNode": {
        "contact-local-1": {
          "id": "contact-local-1",
          "type": "contact",
          "varName": {
            "name": "",
            "value": "???",
            "type": "BOOL",
            "scope": "VAR"
          }
        }
      }
    }
  ]
}
```

字段含义：

- `anchorNodeId` / `anchorNodeVar`：当前选中的节点，同一批 suggestions 共用。
- `suggestions[].startNodes`：新增图元左侧连接的节点 id 数组。
- `suggestions[].endNodes`：新增图元右侧连接的节点 id 数组。
- `suggestions[].position`：新增图元相对当前选中节点的位置，例如 `front`、`behind`、`outsideFront`、`outsideBehind`、`parallel`、`replace`。
- `suggestions[].serialOrParallel`：串联、并联或替换，当前常见值是 `serial` / `parallel`。
- `suggestions[].text`：给用户看的文字说明。
- `suggestions[].addNode`：建议新增的节点 map，key 是新增节点 id，value 是节点对象，结构尽量贴近 `transLd.txt` 里的节点对象，但不带 `sourceIds` / `targetIds`。

## 对接真实数据时的思路

真实前端可以把当前选中的节点 id、当前区段 id 和图 JSON/TXT 路径传给插件：

```ts
const result = await vscode.commands.executeCommand(
  "ide-agent.getLocalGraphSuggestions",
  {
    diagramPath,
    segmentId,
    selectedNodeId,
  }
);
```

拿到返回结果后：

- `result.payload.suggestions[0]` 作为默认预览。
- `suggestion.text` 显示在底部建议条或候选列表里。
- `suggestion.position` / `suggestion.serialOrParallel` 决定预览类型。
- `suggestion.startNodes` / `suggestion.endNodes` 定位新增图元接到哪一组节点之间。
- `suggestion.addNode` 里的节点对象决定新增图元的类型和端口结构。

建议第一版只做：

```text
单条 ghost preview + 浮层/底部条切换 + Tab/Enter 接受 + Esc 取消
```

不要一开始把所有 suggestions 都画到图上。
