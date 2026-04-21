/**
 * 公共组件目录结构说明
 * 
 * 请将以下组件移动到对应的目录中：
 * 
 * 目录结构:
 * components/
 * ├── common/              # 通用基础组件
 * │   ├── DetailPageHeader.vue     # 页面头部 (现有)
 * │   ├── cards/                  # 卡片组件
 * │   │   ├── DataCard.vue        # 数据卡片
 * │   │   ├── StatCard.vue        # 统计卡片
 * │   │   └── AssetCard.vue       # 资产卡片
 * │   ├── tags/                  # 标签组件
 * │   │   ├── StatusTag.vue       # 状态标签
 * │   │   └── CategoryTag.vue     # 分类标签
 * │   ├── buttons/               # 按钮组件
 * │   │   ├── ActionButton.vue   # 操作按钮
 * │   │   └── IconButton.vue     # 图标按钮
 * │   ├── search/                # 搜索组件
 * │   │   └── SearchBar.vue      # 搜索栏
 * │   ├── dialogs/               # 对话框组件
 * │   │   ├── ConfirmDialog.vue  # 确认对话框
 * │   │   ├── FormDialog.vue     # 表单对话框
 * │   │   └── DetailDrawer.vue   # 详情抽屉
 * │   ├── tables/                # 表格组件
 * │   │   ├── DataTable.vue      # 数据表格
 * │   │   └── Pagination.vue     # 分页组件
 * │   └── charts/                # 图表组件
 * │       ├── ProgressChart.vue  # 进度图表
 * │       └── StatusPieChart.vue # 状态饼图
 * │
 * ├── DataImport/          # 数据导入相关组件
 * │   └── DataUploadPanel.vue   # 数据上传面板
 * │
 * ├── DataQuality/         # 数据质量相关组件
 * │   └── DataQualityChecker.vue # 数据质量检查器
 * │
 * ├── Destruction/          # 生命周期管理相关组件
 * │   └── DestructionTaskManager.vue # 销毁任务管理器
 * │
 * ├── debug/               # 调试相关组件
 * │   └── DebugPanel.vue          # 调试面板
 * │
 * └── icons/               # 图标组件
 *     ├── IconSearch.vue
 *     ├── IconFile.vue
 *     ├── IconTrash.vue
 *     └── ...
 */

/**
 * 移动现有组件的命令参考:
 * 
 * # 移动通用组件到 common 目录
 * mv DetailPageHeader.vue common/
 * 
 * # 移动图标组件到 icons 目录
 * mv Icon*.vue icons/
 * mv *.vue icons/
 * 
 * # 移动其他组件
 * mv DataImport/DataUploadPanel.vue DataImport/
 * mv DataQuality/DataQualityChecker.vue DataQuality/
 * mv Destruction/DestructionTaskManager.vue Destruction/
 * mv DebugPanel.vue debug/
 */
