import { CalendarDays, Search, Moon, Sun, Database, Menu, ChevronRight } from 'lucide-react'
import { useStudy } from '@/hooks/useStudyStore'
import { nav } from './Sidebar'
import { daysUntil } from '@/utils/countdown'
import { examOverview } from '@/data/corpus'
import type { Page } from '@/types/study'
import { Modal } from '../common/ProvenanceBadge'
export function DatePicker({ close }: { close: () => void }) {
  const { state, set } = useStudy()
  function change(examDate: string) {
    if (/^\d{4}-/.test(examDate) && !examDate.startsWith('0000')) set({ ...state, examDate })
  }
  return (
    <Modal title="调整复试日期" close={close}>
      <input
        aria-label="目标日期"
        type="date"
        min="0001-01-01"
        max="9999-12-31"
        value={state.examDate}
        onChange={(e) => change(e.target.value)}
      />
      <div className="row justify-between">
        <button onClick={() => change(examOverview.defaultExamDate)}>
          恢复 {examOverview.defaultExamDate}
        </button>
        <button className="primary" onClick={close}>
          完成
        </button>
      </div>
    </Modal>
  )
}
export function TopBar({
  page,
  menu,
  date,
  search,
}: {
  page: Page
  menu: () => void
  date: () => void
  search: () => void
}) {
  const { state, set, openBackup, now } = useStudy(),
    dark = state.theme === 'dark',
    days = daysUntil(state.examDate, now)
  return (
    <header>
      <button className="mobile" title="打开导航" onClick={menu}>
        <Menu />
      </button>
      <div className="crumb">
        <span>文字记者复试</span>
        <ChevronRight size={14} />
        <strong>{nav[page][0]}</strong>
      </div>
      <button className="deadline" onClick={date}>
        <CalendarDays />
        <span>距 {state.examDate} 复试</span>
        {days < 0 ? '已过设定日期' : days === 0 ? '今天复试' : '还有 ' + days + ' 天'}
      </button>
      <button className="searchBtn" title="全站检索" onClick={search}>
        <Search />
        <span>全站检索</span>
        <kbd>Ctrl K</kbd>
      </button>
      <button
        title={dark ? '切换浅色' : '切换深色'}
        onClick={() => set({ ...state, theme: dark ? 'light' : 'dark' })}
      >
        {dark ? <Sun /> : <Moon />}
      </button>
      <button title="数据管理" onClick={openBackup}>
        <Database />
        <span>数据管理</span>
      </button>
    </header>
  )
}
