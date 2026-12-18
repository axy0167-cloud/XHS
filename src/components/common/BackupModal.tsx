import { useState } from 'react'
import { Download, Upload, Trash2 } from 'lucide-react'
import { Modal } from './ProvenanceBadge'
import { useStudy } from '@/hooks/useStudyStore'
import { localDate } from '@/utils/countdown'
import { initialState, serialize, parseBackup } from '@/utils/storage'
import type { StudyState } from '@/types/study'
export function BackupModal({ close }: { close: () => void }) {
  const { state, replace } = useStudy()
  const [pending, stage] = useState<StudyState>(),
    [error, report] = useState(''),
    [reset, confirm] = useState(false)
  function download() {
    const url = URL.createObjectURL(new Blob([serialize(state)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'csj-prep-backup-' + localDate().replaceAll('-', '') + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <Modal title="本地数据管理" close={close}>
      <p>学习记录约 {((serialize(state).length * 2) / 1024).toFixed(1)} KB　·　不含会话录音</p>
      <div className="inset">
        已复习 {Object.keys(state.cards).length} 张　批注{' '}
        {Object.values(state.questions).filter((q) => q.note.trim()).length} 条　写作{' '}
        {state.submissions.length} 篇　面试 {state.interviews.length} 场
      </div>
      <button onClick={download}>
        <Download />
        导出 JSON 备份
      </button>
      <label>
        <span className="row">
          <Upload />
          导入 JSON 恢复
        </span>
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            report('')
            stage(undefined)
            confirm(false)
            if (file)
              try {
                stage(parseBackup(await file.text()))
              } catch (err) {
                report(err instanceof Error ? err.message : '备份读取失败')
              }
          }}
        />
      </label>
      {error && (
        <p role="alert" className="warning">
          {error} 现有记录未改动。
        </p>
      )}
      {!pending && !reset ? (
        <button className="red" onClick={() => confirm(true)}>
          <Trash2 />
          清空全部进度
        </button>
      ) : (
        <div className="warning stack">
          <strong>
            {pending ? '恢复将覆盖本机全部进度和偏好。' : '确定要清空全部进度和偏好？此操作无法撤销。'}
          </strong>
          <div className="row">
            <button
              onClick={() => {
                confirm(false)
                stage(undefined)
              }}
            >
              取消
            </button>
            <button className="primary" onClick={() => replace(pending ?? initialState())}>
              {pending ? '确认恢复' : '确认清空'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
