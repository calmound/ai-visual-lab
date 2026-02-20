import { create } from 'zustand'
import type { ExhibitMeta } from '../engine/types'

interface PlayerState {
  position: { x: number; y: number; z: number }
  yaw: number
  pitch: number
}

interface UIState {
  showHelp: boolean
  showList: boolean
  showInfo: boolean
}

interface ShowroomStore {
  pointerLocked: boolean
  player: PlayerState
  selectedExhibitId: string | null
  hoveredExhibitId: string | null
  ui: UIState
  exhibits: ExhibitMeta[]

  setPointerLocked: (locked: boolean) => void
  setPlayerTransform: (position: { x: number; y: number; z: number }, yaw: number, pitch: number) => void
  selectExhibit: (id: string) => void
  clearSelection: () => void
  setHovered: (id: string | null) => void
  toggleHelp: () => void
  toggleList: () => void
  navigateToExhibit: (id: string) => void
}

const EXHIBITS: ExhibitMeta[] = [
  {
    id: '1',
    name: '古典雕塑 · 沉思者',
    desc: '这件青铜铸造艺术品创作于19世纪末，以极为写实的手法刻画了一位深陷沉思的人物形象。雕塑家通过精准的肌肉张力与重心分布，将内心的挣扎与思考外化为可见的形体语言。作品曾多次在欧洲各大博物馆巡展，被誉为现代雕塑史上的里程碑之一。其所传递的哲学意涵至今仍引发观者的深刻共鸣。',
    modelUrl: '/models/1.glb',
    viewPoint: { x: -8, y: 1.7, z: -2.5 },
    viewYaw: 0,
  },
  {
    id: '2',
    name: '流光琉璃 · 时间之瓶',
    desc: '由当代玻璃艺术家历时两年手工吹制而成，瓶身内部封存了来自七个不同国家的沙粒，象征着时间在不同文明中的流逝与沉淀。光线穿过多层透明琉璃时产生的折射效果，使整件作品在不同角度呈现出截然不同的色彩面貌。这种光与物质的对话，正是艺术家想要传递的核心主题。',
    modelUrl: '/models/2.glb',
    viewPoint: { x: 0, y: 1.7, z: -2.5 },
    viewYaw: 0,
  },
  {
    id: '3',
    name: '数字图腾 · 代码之树',
    desc: '这件作品将传统图腾的造型语言与现代数字美学融为一体。艺术家将数千行真实运行的程序代码以激光雕刻的方式嵌入木质结构，每一行代码对应一段历史上改变人类生活的技术节点。整体造型参考了古代部落的祭祀柱，寓意着数字技术已成为当代社会新的精神图腾与文化符号。',
    modelUrl: '/models/3.glb',
    viewPoint: { x: 8, y: 1.7, z: -2.5 },
    viewYaw: 0,
  },
  {
    id: '4',
    name: '星云织物 · 宇宙之网',
    desc: '艺术家受到哈勃望远镜拍摄的星云图像启发，将宇宙尺度的壮美压缩于这件精密编织的纤维装置中。作品采用特殊的光导纤维材料，能够根据观者与作品的距离自动调节发光强度，营造出如同置身星海的沉浸体验。它不仅仅是一件艺术品，更是一次关于人类与宇宙关系的哲学追问。',
    modelUrl: '/models/4.glb',
    viewPoint: { x: -8, y: 1.7, z: 6.5 },
    viewYaw: 0,
  },
  {
    id: '5',
    name: '声景雕塑 · 静默之声',
    desc: '这件雕塑的独特之处在于它同时占据了视觉与听觉两个维度。雕塑内部安装了微型麦克风阵列，能够捕捉展厅内观者走动的声音，并将其转化为雕塑表面的微弱震动。观者如果用手触碰，便能感受到由周围环境声音所催生的振动频率，体验一种将声音可视化、具身化的全新感官经历。',
    modelUrl: '/models/5.glb',
    viewPoint: { x: 0, y: 1.7, z: 6.5 },
    viewYaw: 0,
  },
  {
    id: '6',
    name: '生态容器 · 失落的花园',
    desc: '这件装置作品呈现了一个被密封于玻璃容器中的微型生态系统，其中的植被与土壤已经在完全封闭的状态下自给自足地存活了逾十年。艺术家以此隐喻人类文明与自然环境之间脆弱却又顽强的平衡关系。每一次光线的变化都会在玻璃表面折射出不同的绿意，仿佛是自然对人类的无声回应。',
    modelUrl: '/models/6.glb',
    viewPoint: { x: 8, y: 1.7, z: 6.5 },
    viewYaw: 0,
  },
]

export const useShowroomStore = create<ShowroomStore>((set, get) => ({
  pointerLocked: false,
  player: { position: { x: 0, y: 1.7, z: 10 }, yaw: 0, pitch: 0 },
  selectedExhibitId: null,
  hoveredExhibitId: null,
  ui: { showHelp: true, showList: true, showInfo: false },
  exhibits: EXHIBITS,

  setPointerLocked: (locked) => set({ pointerLocked: locked }),

  setPlayerTransform: (position, yaw, pitch) =>
    set({ player: { position, yaw, pitch } }),

  selectExhibit: (id) =>
    set({ selectedExhibitId: id, ui: { ...get().ui, showInfo: true } }),

  clearSelection: () =>
    set({ selectedExhibitId: null, ui: { ...get().ui, showInfo: false } }),

  setHovered: (id) => set({ hoveredExhibitId: id }),

  toggleHelp: () =>
    set({ ui: { ...get().ui, showHelp: !get().ui.showHelp } }),

  toggleList: () =>
    set({ ui: { ...get().ui, showList: !get().ui.showList } }),

  navigateToExhibit: (id) => {
    const exhibit = get().exhibits.find((e) => e.id === id)
    if (!exhibit) return
    set({ selectedExhibitId: id, ui: { ...get().ui, showInfo: true } })
    // The actual navigation is handled by Viewer via viewerRef
    window.dispatchEvent(new CustomEvent('navigate-exhibit', { detail: exhibit }))
  },
}))
