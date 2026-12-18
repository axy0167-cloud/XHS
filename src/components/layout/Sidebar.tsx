import {
  LayoutDashboard,
  Newspaper,
  LibraryBig,
  Layers3,
  PenLine,
  Mic,
  BookOpenText,
  PanelLeftClose,
  PanelLeftOpen,
  HardDrive,
  X,
} from 'lucide-react'
import { useStudy } from '@/hooks/useStudyStore'
import type { Page } from '@/types/study'
export const nav = {
  dashboard: ['备考冲刺看板', LayoutDashboard],
  briefing: ['考情全景', Newspaper],
  templates: ['高分模板库', BookOpenText],
  questions: ['真题与实战题库', LibraryBig],
  cards: ['记忆闪卡', Layers3],
  writing: ['笔试实战工作台', PenLine],
  mock: ['模拟面试舱', Mic],
} as const
export function Sidebar({
  page,
  collapsed,
  toggle,
  close,
}: {
  page: Page
  collapsed: boolean
  toggle: () => void
  close: () => void
}) {
  const { go, saved } = useStudy()
  return (
    <aside>
      <div className="brand">
        <b>证</b>
        <div>
          <h2>中证编辑部</h2>
          <small>NEWSROOM DESK</small>
        </div>
        <button className="mobile" aria-label="关闭导航" onClick={close}>
          <X />
        </button>
      </div>
      <nav>
        {(Object.keys(nav) as Page[]).map((p, i) => {
          const [name, Icon] = nav[p]
          return (
            <div key={p}>
              {(i === 0 || i === 3) && (
                <div className="navTitle">{i === 0 ? '备考导航' : '实战训练'}</div>
              )}
              <button title={name} aria-current={p === page ? 'page' : undefined} onClick={() => go(p)}>
                <Icon />
                <span>{name}</span>
              </button>
            </div>
          )
        })}
      </nav>
      <footer>
        <div className="row">
          <HardDrive />
          <span>{saved ? '进度已保存至本机' : '本机保存失败'}</span>
        </div>
        <button className="desktop" title={collapsed ? '展开导览栏' : '折叠导览栏'} onClick={toggle}>
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          <span>折叠导览栏</span>
        </button>
      </footer>
    </aside>
  )
}
