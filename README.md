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

- `← / →`：切换上一条 / 下一条建议
- `Tab / Enter`：接受当前建议
- `Esc`：隐藏当前 ghost preview
- 鼠标 hover 候选列表：切换当前 ghost preview
- 点击候选列表：接受对应建议

## 对接真实数据时的思路

真实前端可以把当前选中的节点 id 和图 JSON/TXT 路径传给插件：

```ts
vscode.commands.executeCommand("ide-agent.getLocalGraphSuggestions", {
  diagramPath,
  selectedNodeId,
});
```

拿到返回结果后：

- `payload.suggestions[0]` 作为默认预览
- `placement.text` 显示在浮层里
- `mode` 决定 ghost preview 类型
- `insertAfterNodeId` / `insertBeforeNodeId` 定位串联插入
- `parallelToNodeId` / `branchFromNodeId` / `branchToNodeId` 定位并联分支
- `addElement` 决定新增图元的类型和显示内容

建议第一版只做：

```text
单条 ghost preview + 浮层切换 + Tab/Enter 接受 + Esc 取消
```

不要一开始把所有 suggestions 都画到图上。
