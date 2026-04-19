# 多语言翻译继续工作指南

## 项目概述
这是一个花酥制作非遗文化教育项目（锦绣花酥），需要支持中文、英文、俄语三语切换。已经建立了基本的多语言框架，但还有很多硬编码文本需要替换为国际化翻译。

## 已完成的工作
1. ✅ 建立了完整的多语言架构：
   - `src/i18n.ts` - i18next初始化配置
   - `src/store/useLanguageStore.ts` - 语言状态管理
   - `src/locales/zh.json`, `en.json`, `ru.json` - 翻译文件
   - `src/components/Common/LanguageSwitcher.tsx` - 语言切换器组件

2. ✅ 修复了部分文件的硬编码文本：
   - `src/pages/Craft/Craft.tsx` - 花酥制作主页面
   - `src/pages/DecoratePage.tsx` - 装饰页面
   - `src/components/Craft/InteractiveStep.tsx`中的KneadDoughInteraction组件
   - 在翻译文件中添加了新的翻译键

3. ✅ 添加了缺失的翻译键：
   - `common.makingWithName` - "制作{{name}}"
   - `common.carefullyMadeWithDescription` - "精心制作的{{name}}，{{description}}"
   - `decorate.lockedAlert` - "🏮 尚未解锁！\n获取条件：{{condition}}"
   - `craft.interactive.kneadDough` - 揉面团交互的完整翻译

## 需要继续完成的工作
### 主要问题区域：花酥工坊（Craft模块）
以下文件包含硬编码中文文本，需要国际化：

**交互组件文件：**
1. `src/components/Craft/FoldInteraction.tsx` - 折叠交互
2. `src/components/Craft/OrchidDecorateInteraction.tsx` - 兰花酥装饰交互
3. `src/components/Craft/EggWashBakeInteraction.tsx` - 刷蛋液烘烤交互
4. `src/components/Craft/ChrysanthemumTwistInteraction.tsx` - 菊花扭转交互
5. `src/components/Craft/ChrysanthemumCutInteraction.tsx` - 菊花切割交互
6. `src/components/Craft/FillInteraction.tsx` - 填充交互
7. `src/components/Craft/OrchidShapeInteraction.tsx` - 兰花造型交互
8. `src/components/Craft/DualRecipeInteraction.tsx` - 双配方交互
9. `src/components/Craft/LayerFoldInteraction.tsx` - 层次折叠交互
10. `src/components/Craft/InteractiveStep.tsx`中除KneadDoughInteraction外的其他交互组件

**数据文件：**
11. `src/data/flowerCakeTypes.ts` - 花酥类型定义（可能包含中文描述）

**其他页面：**
12. `src/pages/Login.tsx` - 登录页面（第17行有硬编码"匠人"前缀）
13. 其他可能包含硬编码的页面

## 多语言实现规则
1. **所有用户可见文本必须使用翻译函数**：
   ```tsx
   const { t } = useTranslation();
   // 使用方式：
   t('namespace.key')
   t('namespace.key', { variable: value }) // 带参数的翻译
   ```

2. **翻译键命名规范**：
   - 按功能模块组织：`craft.interactive.componentName.fieldName`
   - 通用文本放在`common`命名空间
   - 页面特定文本放在对应页面命名空间

3. **翻译文件结构**：
   - 在`src/locales/zh.json`, `en.json`, `ru.json`中添加对应翻译
   - 保持三个语言文件结构一致

4. **组件修改步骤**：
   ```tsx
   // 1. 导入useTranslation
   import { useTranslation } from 'react-i18next';
   
   // 2. 在组件内获取t函数
   const { t } = useTranslation();
   
   // 3. 替换硬编码文本
   // 原：<h3>揉面团</h3>
   // 新：<h3>{t('craft.interactive.kneadDough.title')}</h3>
   
   // 4. 在翻译文件中添加对应键值
   ```

## 具体任务优先级
### 高优先级（花酥工坊核心交互）
1. 处理所有`src/components/Craft/`下的交互组件
2. 检查`src/data/flowerCakeTypes.ts`中的硬编码
3. 修复`Login.tsx`中的硬编码

### 中优先级
4. 扫描其他页面：Shop.tsx, Orders/Orders.tsx, Task.tsx等
5. 检查`src/components/`下的其他组件

### 低优先级
6. 验证所有翻译键在三语文件中都存在
7. 测试语言切换功能是否正常工作

## 注意事项
1. **不要遗漏任何用户可见文本**：按钮、标题、描述、提示、错误消息、确认对话框等
2. **保持翻译上下文**：翻译时要考虑使用场景，确保语义准确
3. **统一风格**：保持翻译风格一致，专业术语统一
4. **测试验证**：完成修改后，切换三种语言测试显示是否正确

## 开始工作
请按照上述优先级，逐个文件检查并替换硬编码文本为翻译函数。先从`src/components/Craft/`目录下的文件开始，这是花酥工坊的核心交互组件。

完成每个文件后，记得在对应的翻译文件（zh.json, en.json, ru.json）中添加翻译键值。确保三个语言文件都有对应的翻译。