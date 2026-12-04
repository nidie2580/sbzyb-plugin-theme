# 主题工坊 · SBZYB 助手插件

给 [SBZYB 助手](https://download.sbzyb.cn/) 用的 UI 插件：自定义强调色、深色/浅色、界面风格，带独立设置界面和悬浮窗演示。

## 安装

助手 → 设置 → 插件 → 从仓库安装，填：

```
nidie2580/sbzyb-plugin-theme
```

或者直接下载 `dist/cn.sbzyb.plugin.theme-1.2.0.sbzp`，用「选择安装包」导入。

## 功能

- 8 个预设强调色，实时预览
- 深色 / 浅色切换
- 经典 / Material 3 / MiuiX 三种外观风格
- 悬浮窗演示（受宿主限制：最大占屏 45%，四边留 48dp，不挡手势，不可获得焦点）

## 权限

| 权限 | 用途 |
|---|---|
| `ui.theme` | 修改强调色与外观 |
| `ui.toast` | 显示提示 |
| `storage` | 保存所选颜色 |
| `window.overlay` | 悬浮窗演示（需在插件中心单独授权） |

## 仓库索引

根目录的 `sbzyb-repo.json` 供助手「从仓库安装」读取，`dist/` 下是打包好的 `.sbzp`。

## 许可

MIT
