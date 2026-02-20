# 1. 项目目标与范围

目标：实现一个室内虚拟展厅第一人称漫游应用，用户可在展厅中移动、查看展品、打开展品详情，配套小地图/展品列表/操作说明 UI。

范围（本章交付）：

* 单页应用：左侧/主体为 3D 展厅视窗；右侧为控制与信息 UI（或顶部+侧边组合）。
* 第一人称漫游：WASD + 鼠标视角（PointerLock）。
* 简单碰撞：不能穿墙/不能穿展柜（AABB 或圆形胶囊近似）。
* 展品交互：靠近提示、点击展品弹出详情、选中高亮。
* UI：小地图、展品列表快速定位、操作说明面板。
* 灯光：室内灯光方案（不使用 HDRI）。

---

# 2. 技术栈（确定）

* 构建：pnpm、Vite
* 语言：TypeScript
* UI：React、Tailwind CSS v4
* 3D：Three.js（原生 three，不强制 r3f）
* 状态：Zustand
* 组件库：shadcn UI（可选，主要用于快速搭建 UI 面板）

说明：Three.js 渲染与交互核心放在「引擎层（Engine）」中，由 React 负责 UI 与生命周期挂载；Zustand 统一管理“锁定状态、当前展品、玩家位置、UI开关”等状态。

---

# 3. 素材约束与资源组织

你当前资源：

* 展品：6 个 `.glb`
* 地面 PBR：`public/plane`（建议包含 albedo/normal/roughness/ao 等）
* 墙面 PBR：`public/wall`

Vite 约定：

* `public/**` 会被原样拷贝到构建产物根目录，访问路径为 `/<folder>/...`

  * 地面贴图加载路径示例：`/plane/albedo.jpg`
  * 墙面贴图加载路径示例：`/wall/normal.jpg`
* 展品 glb 建议也放 `public/models/*.glb`（你可按实际路径调整）

建议你统一一个展品目录（便于批量加载与列表生成）：

* `public/models/01.glb ... 06.glb`

---

# 4. 页面结构与功能分区

单页布局（PC，不考虑移动端）：

* 3D 视窗（主区域）

  * PointerLock 控制
  * 展厅渲染
  * 交互射线拾取
* 右侧控制面板（或浮层）

  * 展品列表（点击：导航/定位/高亮）
  * 当前展品信息（选中后展示：标题/描述/作者/年份等）
  * 操作说明（WASD、鼠标、ESC）
* 左上角（或右上角）小地图

  * 显示玩家位置与朝向
  * 展品点位标记

---

# 5. 交互规格（可直接按此实现）

## 5.1 控制与锁定

* 点击 3D 视窗：进入 PointerLock（锁鼠标）
* ESC：退出 PointerLock（释放鼠标）
* 锁定时：

  * 鼠标移动：控制视角 yaw/pitch
  * WASD：前后左右移动
  * Shift（可选）：加速
* 未锁定时：

  * 鼠标可操作 UI（列表/弹窗）

## 5.2 靠近提示

* 当玩家与某展品距离 < `CONFIG.interactDistance`（建议 2.0m）：

  * 屏幕中央或靠近展品位置显示提示：“点击查看详情”
  * 同时可轻量高亮边缘（可选）

## 5.3 点击展品与详情

* 锁定状态下点击鼠标左键：

  * 如果射线命中展品且距离满足阈值：

    * Zustand 设置 `selectedExhibitId`
    * 打开详情弹窗/侧栏
    * 展品进入“选中高亮”
* 再次点击空白：

  * 取消选中（或保持选中，按你的课程设定）

## 5.4 展品列表快速导航

* UI 列表点击某展品：

  * 触发“导航”：

    * 方案 A（简单）：瞬移玩家到展品前方安全点（推荐教学，确定性强）
    * 方案 B（平滑）：插值移动到目标点（可加）
  * 自动选中该展品并打开详情

## 5.5 小地图

* 展示：

  * 玩家点位（一个点/箭头）
  * 展品点位（6 个点）
* 点击展品点位（可选）：

  * 同列表导航逻辑一致

---

# 6. 灯光方案（不用 HDRI）

目标：室内展厅“亮度足够 + 阴影可控 + 展品突出”。

推荐默认组合：

* HemisphereLight（环境基底光）：保证不死黑
* 2~4 个 SpotLight（顶灯阵列）：提供主要照明
* 6 个弱 SpotLight / PointLight（每个展品一个重点光，可选只在选中时增强）
* 阴影策略：

  * 只给 1~2 个顶灯开启 `castShadow`
  * `shadow.mapSize` 1024 起步
  * 控制阴影开销，保证第一人称流畅

---

# 7. 碰撞与移动（简单且稳定的实现路线）

建议用“玩家圆形碰撞体 + AABB 障碍物”：

* 玩家：二维圆（x,z），半径 `playerRadius`（建议 0.35~0.5）
* 墙体/展柜：AABB（axis-aligned bounding box）
* 每帧按输入计算期望位移 `deltaMove`
* 分轴（X、Z）做碰撞解决：

  * 先尝试移动 X，碰撞则回退 X
  * 再尝试移动 Z，碰撞则回退 Z
* 优点：实现简单、稳定、教学友好

障碍物来源：

* 你自己搭的展厅墙/展柜：创建时同步注册对应 AABB
* 展品可不做硬碰撞（看需求），一般展柜做即可

---

# 8. 数据与状态管理（Zustand 统一收口）

建议 store（核心字段）：

* pointerLocked: boolean
* player: { position: {x,y,z}, yaw, pitch }
* selectedExhibitId: string | null
* hoveredExhibitId: string | null（靠近提示/射线命中）
* ui: { showHelp: boolean, showList: boolean, showInfo: boolean }
* exhibits: ExhibitMeta[]（id、name、desc、position、modelUrl、thumbnail 可选）
* actions:

  * lockPointer / unlockPointer
  * setPlayerTransform
  * selectExhibit / clearSelection
  * navigateToExhibit(id)

状态边界：

* Three 引擎每帧更新 player position -> 写入 store（节流/每 100ms 一次也行）
* UI 从 store 订阅 selectedExhibitId、player.position 等进行展示
* 导航动作由 UI 触发，最终落到引擎执行（瞬移/插值），完成后回写 store

---

# 9. 推荐目录结构（React + Three 原生）

```
18-virtual-showroom/
  package.json
  vite.config.ts
  tsconfig.json
  src/
    app/
      App.tsx
      layout/
        MainLayout.tsx          // 3D区域 + 右侧面板布局
    engine/
      Viewer.ts                // Three 引擎入口：init/update/dispose
      world/
        buildRoom.ts           // 墙/地/顶/展柜构建 + 注册碰撞体
        buildLights.ts         // 灯光方案
        buildExhibits.ts       // 加载 6 个展品 glb + 放置点位
      controls/
        PointerLockFPS.ts      // PointerLockControls 封装 + WASD 输入
      interaction/
        raycastPick.ts         // 射线拾取展品
        proximity.ts           // 距离检测：靠近提示
      physics/
        collision.ts           // 圆 vs AABB
      assets/
        textureLoaders.ts      // PBR贴图批量加载（plane/wall）
        gltf.ts                // GLTFLoader + DRACO(可选)
      types.ts
    store/
      useShowroomStore.ts
    ui/
      panels/
        ExhibitList.tsx
        ExhibitInfo.tsx
        HelpPanel.tsx
      widgets/
        MiniMap.tsx
        Crosshair.tsx          // 屏幕准星（FPS常用）
        ToastHint.tsx          // “点击查看详情”提示
    styles/
      index.css
    main.tsx
  public/
    plane/...
    wall/...
    models/exhibits/01.glb ...
```

说明：

* `engine/Viewer.ts` 由 React 在组件挂载时创建，卸载时 dispose。
* `ui/**` 全 React，仅读 store。
* `public/**` 放置你现有素材路径，Three 加载直接用 `/plane/...`、`/wall/...`、`/models/...`。

---

# 10. 关键实现要点（踩坑规避清单）

1. 颜色空间与贴图类型

* BaseColor（albedo）需要 sRGB
* normal/roughness/ao 保持线性
* renderer 使用正确 colorSpace（Three 新版本默认更严格）

2. 资源释放

* 切换场景/热更新时确保 dispose：geometry/material/texture
* GLTF 中材质贴图也要处理（课程可先简化）

3. PointerLock 与 UI 冲突

* 只在“点击 3D 视窗”时请求锁定
* ESC 释放后 UI 可用
* UI 点击不应触发重新锁定（事件 stopPropagation）

4. 射线拾取与可交互对象集合

* 展品 mesh 加入 `interactable[]`
* 或给展品根节点挂 `userData.exhibitId`

5. 导航落点

* 给每个展品定义一个“观察点”（位置 + 朝向）
* 避免瞬移到展品内部造成卡住

---

# 11. UI 功能清单（你可以按此验收）

* 3D 视窗

  * 显示准星（锁定时）
  * 显示靠近提示（满足距离 + 有命中）
* 展品列表

  * 6 个展品条目
  * 点击：导航 + 选中 + 打开详情
* 展品详情面板

  * 标题/描述/其它字段（先静态 JSON 即可）
  * 关闭按钮：取消选中或仅关闭面板
* 小地图

  * 玩家点位 + 朝向
  * 展品点位
* 操作说明面板

  * WASD、鼠标、ESC、点击查看
  * 可折叠

# 其他
关于展品标题和内容先使用文字站位，内容需要多一点，后续我会提供文案。
