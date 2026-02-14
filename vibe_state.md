# Project Vibe State & Handover

## 1. 项目背景与目标
**D&D 5e 英雄实验室 (Hero Lab)**
这是一个基于 Web 的龙与地下城 5版 (D&D 5e) 角色卡生成器。目标是提供一个沉浸式、步骤清晰的角色创建向导，并支持实时预览和 PDF 导出。项目特别强调**中文本地化**，严格遵循 FVTT 社区汉化标准。

## 2. 技术栈与核心架构
*   **核心框架**: React 19 + Vite 7
*   **样式库**: Tailwind CSS 4 (配合自定义字体和 parchment 纸质风格)
*   **关键库**: 
    *   `html2canvas` + `jspdf`: 用于将角色卡导出为 PDF。
*   **目录结构**:
    *   `src/data/`: **单一数据源**。包含 `classes.js`, `races.js`, `items.js` (SRD 数据) 以及 `localization.js` (汉化映射)。
    *   `src/components/`: UI 组件，如 `BioPanel.jsx` (背景/特质) 和 `CombatPanel.jsx` (战斗数据)。
    *   `src/characterUtils.js`: **核心规则逻辑**。包含 AC 计算、属性调整值、HP 计算等纯函数。
    *   `src/App.jsx`: 全局状态管理 (Wizard 步骤控制) 和主布局。

## 3. 已完成进度
*   **角色创建向导 (Steps 1-5)**:
    *   **职业 (Class)**: 支持战士、法师、游荡者、牧师 (含核心数据与特性)。
    *   **种族 (Race)**: 支持人类、精灵、矮人、半身人 (含属性加成逻辑)。
    *   **属性 (Attributes)**: 实现了属性点分配及种族加成计算 (+2/+1)。
    *   **技能 (Skills)**: 基于职业熟练项的动态选择逻辑 (已修复路径 Bug)。
    *   **装备 (Equipment)**: 护甲/盾牌/武器选择，并自动计算 AC。
*   **实时预览面板**:
    *   **双面板切换**: 战斗面板 (Combat) 与 档案面板 (Bio)。
    *   **布局优化**: 技能列表双列紧凑排版，无滚动条设计。
*   **功能特性**:
    *   **PDF 导出**: 一键生成当前状态的角色卡图片/PDF。
    *   **汉化支持**: 核心术语 (技能、属性、特质) 已对齐 `fvtt-import.json`。

## 4. 当前的焦点 (Current Context)
*   **最近修复**:
    *   修复了“选择技能”页面空白的问题 (原因：`classes.js` 数据结构路径 `proficiencies.skills` 与代码不匹配)。
    *   修复了 AC 显示为 `NaN` 的问题 (原因：`items.js` 字段 `ac` 与代码中 `baseAC` 不匹配)。
    *   修复了技能和属性的汉化显示。
*   **当前状态**: 
    *   核心流程 (Step 1-5) 已跑通且无报错。
    *   数据层 (`src/data`) 与 逻辑层 (`characterUtils.js`) 的字段已完成对齐。

## 5. 已知问题与待办 (Bug & TODO)
*   **待办 (Features)**:
    *   **亚种 (Subraces)**: 目前代码中有预留但未完全实现 UI 选择逻辑。
    *   **施法模块 (Spellcasting)**: 法师/牧师尚未实装法术书选择功能。
    *   **背景 (Backgrounds)**: 目前仅有简单的文本输入，缺乏 SRD 背景 (如士兵、侍僧) 的机械收益选择。
    *   **等级提升 (Level Up)**: 目前专注于 Lv1 建卡，需扩展升级逻辑。
*   **维护 (Maintenance)**:
    *   **汉化验证**: 需继续根据 `fvtt-import.json` 深度验证种族特质描述的翻译。

## 6. 编码规范与偏好 (Rules)
*   **本地化原则 (CRITICAL)**: 
    *   严禁自行翻译专有名词。**必须** 查阅 `src/data/fvtt-import.json` 或使用 `src/data/localization.js` 中的常量。
    *   UI 显示格式通常为：`中文名称 (English Name)`。
*   **数据驱动**: 
    *   不要在组件中硬编码数值。所有规则数据（如生命骰、熟练项、物品属性）必须来自 `src/data/` 下的配置文件。
*   **UI 风格**:
    *   保持“紧凑”和“纸质感”。尽量避免在预览卡片中出现滚动条。
    *   颜色主题：Slate-900 (文字), Amber-600/800 (高亮/边框), Parchment (背景)。
*   **代码习惯**:
    *   优先修改现有文件，避免创建过多碎片化文件。
    *   使用 `characterUtils.js` 集中管理 D&D 规则计算，保持组件纯净。
