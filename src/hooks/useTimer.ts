import { useEffect, useState } from 'react'
export function useTimer(seconds: number, auto = false) {
  const [remaining, store] = useState(seconds * 1000)
  const [deadline, end] = useState(auto ? Date.now() + seconds * 1000 : 0)
  const [now, tick] = useState(Date.now)
  const left = deadline ? Math.max(0, deadline - now) : remaining
  useEffect(() => {
    if (!deadline || !left) return
    const id = setInterval(() => tick(Date.now()), 200)
    return () => clearInterval(id)
  }, [deadline, !!left])
  function reset(duration = seconds, run = false) {
    const time = Date.now()
    tick(time)
    store(duration * 1000)
    end(run ? time + duration * 1000 : 0)
  }
  function toggle() {
    const time = Date.now()
    tick(time)
    if (deadline) {
      store(Math.max(0, deadline - time))
      end(0)
    } else end(time + remaining)
  }
  return { seconds: Math.ceil(left / 1000), running: !!deadline && left > 0, reset, toggle }
}
