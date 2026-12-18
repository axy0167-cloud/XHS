import { useEffect, useState } from 'react'
import { StudyContext, useStudyStore } from '@/hooks/useStudyStore'
import type { Page, Navigate } from '@/types/study'
import { Sidebar, nav } from '@/components/layout/Sidebar'
import { TopBar, DatePicker } from '@/components/layout/TopBar'
import { CommandPaletteModal } from '@/components/common/CommandPaletteModal'
import { BackupModal } from '@/components/common/BackupModal'
import { DashboardView } from '@/components/views/DashboardView'
import { BriefingAndTemplatesView } from '@/components/views/BriefingAndTemplatesView'
import { QuestionBankView } from '@/components/views/QuestionBankView'
import { FlashcardsView } from '@/components/views/FlashcardsView'
import { WritingLabView } from '@/components/views/WritingLabView'
import { MockInterviewView } from '@/components/views/MockInterviewView'
export default function App() {
  const store = useStudyStore()
  const [{ page, target, key }, route] = useState<{ page: Page; target: string; key: number }>({
    page: 'dashboard',
    target: '',
    key: 0,
  })
  const [collapsed, collapse] = useState(false),
    [drawer, show] = useState(false),
    [focus, immerse] = useState(false)
  const [modal, open] = useState(''),
    close = () => open(''),
    date = () => open('date')
  const go: Navigate = (page, target = '') => {
    route((r) => ({ page, target, key: r.key + 1 }))
    close()
    show(false)
    immerse(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    document.documentElement.classList.toggle('dark', store.state.theme === 'dark')
  }, [store.state.theme])
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show(false)
        open('search')
      }
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
        show(false)
        immerse(false)
      }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [])
  const view = {
    dashboard: <DashboardView date={date} />,
    briefing: <BriefingAndTemplatesView />,
    templates: <BriefingAndTemplatesView templatesTab />,
    questions: <QuestionBankView />,
    cards: <FlashcardsView />,
    writing: <WritingLabView />,
    mock: <MockInterviewView />,
  }
  return (
    <StudyContext.Provider
      value={{
        ...store,
        go,
        target,
        focus,
        toggleFocus: () => immerse(!focus),
        openBackup: () => open('backup'),
        replace: (s) => {
          store.set(s)
          go('dashboard')
        },
      }}
    >
      <div
        className={[
          'shell',
          collapsed ? 'compact' : '',
          drawer ? 'drawer' : '',
          focus ? 'focus' : '',
        ].join(' ')}
      >
        {drawer && <button className="shade" aria-label="收起菜单" onClick={() => show(false)} />}
        <Sidebar
          page={page}
          collapsed={collapsed}
          toggle={() => collapse(!collapsed)}
          close={() => show(false)}
        />
        <TopBar page={page} menu={() => show(true)} date={date} search={() => open('search')} />
        <main key={key} className="stack">
          {!store.saved && (
            <div className="warning" role="alert">
              本机存储不可用或空间不足。当前更改仅保留在本页，请及时导出备份。
            </div>
          )}
          {page !== 'dashboard' && !focus && (
            <div className="sectionHead">
              <h1>{nav[page][0]}</h1>
              <span>中证编辑部　/　{String(Object.keys(nav).indexOf(page) + 1).padStart(2, '0')}</span>
            </div>
          )}
          {view[page]}
        </main>
        {modal === 'date' && <DatePicker close={close} />}
        {modal === 'search' && <CommandPaletteModal close={close} />}
        {modal === 'backup' && <BackupModal close={close} />}
      </div>
    </StudyContext.Provider>
  )
}
