import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { LocalNotifications } from '@capacitor/local-notifications'
import {
  PawPrint, Heart, Utensils, BookOpen, CalendarDays, Sparkles,
  Check, Plus, RotateCcw, Download, Star, ChevronLeft, ChevronRight,
  Trash2, Pencil, X, Bell, Clock
} from 'lucide-react'
import './style.css'

const examList = [
  { date:'2026-12-18', name:'管理心理学', short:'管理心理学', tone:'pink' },
  { date:'2026-12-19', name:'马克思主义基本原理', short:'马原', tone:'yellow' },
  { date:'2026-12-21', name:'人力资源管理', short:'人力资源管理', tone:'blue' },
  { date:'2026-12-22', name:'管理信息系统', short:'管理信息系统', tone:'blue' },
  { date:'2026-12-24', name:'财务管理', short:'财务管理', tone:'pink' },
  { date:'2026-12-25', name:'管理运筹学', short:'运筹学', tone:'yellow' },
  { date:'2026-12-30', name:'宏观经济学', short:'宏观经济学', tone:'green' }
]

const plan = {
  '2026-12-16': [
    ['管理心理学','梳理核心理论、人物与高频概念',60],
    ['财务管理','从资金时间价值开始，整理公式与例题',50],
    ['运筹学','线性规划：模型建立与图解法',45]
  ],
  '2026-12-17': [
    ['管理心理学','背诵重点框架，做一轮题目查漏',90],
    ['马原','整理选择题错题与常考原理',30],
    ['财务管理','资金时间价值基础题',40],
    ['运筹学','单纯形法基本步骤',40]
  ],
  '2026-12-18': [
    ['管理心理学','考前快速过框架；考试后休息',45],
    ['马原','题库刷题，整理错题和易混概念',90],
    ['运筹学','复盘线性规划基本题型',35]
  ],
  '2026-12-19': [
    ['马原','考前错题回顾；考试后休息',30],
    ['人力资源管理','按课程重点快速过章节框架',45],
    ['管理信息系统','整理概念、系统类型与流程',40],
    ['财务管理','练习资金时间价值题',40]
  ],
  '2026-12-20': [
    ['人力资源管理','背诵重点与简答题框架',60],
    ['管理信息系统','重点概念与简答题',50],
    ['财务管理','财务指标与基本计算题',55],
    ['运筹学','运输问题或课程重点题型',40]
  ],
  '2026-12-21': [
    ['人力资源管理','考前回顾；考试后休息',30],
    ['管理信息系统','按老师重点查漏补缺',60],
    ['财务管理','重点公式＋典型题',60],
    ['运筹学','整理标准书面步骤',40]
  ],
  '2026-12-22': [
    ['管理信息系统','考前快速回顾；考试后休息',30],
    ['财务管理','集中练习核心计算题',90],
    ['运筹学','线性规划与运输问题综合练习',60]
  ],
  '2026-12-23': [
    ['财务管理','按题型复习公式、计算与易错点',100],
    ['运筹学','单纯形法、对偶或运输题专项',90]
  ],
  '2026-12-24': [
    ['财务管理','考前公式回顾；考试后休息',35],
    ['运筹学','高频题型完整书面过程练习',100]
  ],
  '2026-12-25': [
    ['运筹学','考前回顾步骤与易错点；考试后休息',40],
    ['宏观经济学','整理各章框架，列出薄弱章节',40]
  ],
  '2026-12-26': [
    ['宏观经济学','国民收入核算、简单国民收入决定',90],
    ['宏观经济学','结合PPT整理公式与图形',45]
  ],
  '2026-12-27': [
    ['宏观经济学','产品市场与货币市场一般均衡（IS-LM）',90],
    ['宏观经济学','AD-AS模型与曲线移动',60]
  ],
  '2026-12-28': [
    ['宏观经济学','消费理论、货币需求等重点理论',90],
    ['宏观经济学','简答题背诵与图形题练习',50]
  ],
  '2026-12-29': [
    ['宏观经济学','全书框架回顾＋模拟自测＋错题',120]
  ],
  '2026-12-30': [
    ['宏观经济学','考前轻量回顾，检查公式和图形',35]
  ]
}

const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

const fmt = d => d
  ? `${Number(d.slice(5,7))}月${Number(d.slice(8,10))}日`
  : ''

const makeId = () =>
  `item-${Date.now()}-${Math.random().toString(36).slice(2,8)}`

const makeNotifId = () =>
  Math.floor(Date.now() % 2000000000) + 1

const timeToMinutes = time => {
  if (!time) return 0
  const [h,m] = time.split(':').map(Number)
  return h * 60 + m
}

const readStore = () => {
  try {
    const data = JSON.parse(localStorage.getItem('tama-exam-data') || '{}')
    const custom = {}

    Object.entries(data.custom || {}).forEach(([date,list]) => {
      custom[date] = (list || []).map((item,index) =>
        typeof item === 'string'
          ? {
              id:`old-${date}-${index}`,
              name:item,
              startTime:'',
              endTime:'',
              remind:false,
              notifId:null
            }
          : item
      )
    })

    const done = { ...(data.done || {}) }

    // 兼容旧版固定任务的打卡记录
    Object.entries(plan).forEach(([date,list]) => {
      list.forEach((task,index) => {
        const oldKey = `${date}-${index}-${task[0]}`
        const newKey = `base-${date}-${index}`
        if (done[oldKey] && !done[newKey]) done[newKey] = true
      })
    })

    return {
      ...data,
      custom,
      done,
      taskOverrides:data.taskOverrides || {},
      deletedTasks:data.deletedTasks || [],
      customExams:data.customExams || [],
      examOverrides:data.examOverrides || {},
      deletedExams:data.deletedExams || []
    }
  } catch {
    return {
      custom:{},
      done:{},
      taskOverrides:{},
      deletedTasks:[],
      customExams:[],
      examOverrides:{},
      deletedExams:[]
    }
  }
}

function App() {
  const [store,setStore] = useState(readStore)

  const [selected,setSelected] = useState(() => {
    const today = todayKey()
    return today < '2026-12-16' ? '2026-12-16' : today
  })

  const [weekStart,setWeekStart] = useState('2026-12-16')
  const [tab,setTab] = useState('today')
  const [installPrompt,setInstallPrompt] = useState(null)

  const [editorOpen,setEditorOpen] = useState(false)
  const [editingId,setEditingId] = useState(null)
  const [editingBase,setEditingBase] = useState(false)

  const [taskName,setTaskName] = useState('')
  const [taskDescription,setTaskDescription] = useState('')
  const [taskDate,setTaskDate] = useState(todayKey())
  const [taskDuration,setTaskDuration] = useState('30')
  const [startTime,setStartTime] = useState('19:00')
  const [endTime,setEndTime] = useState('19:30')
  const [remind,setRemind] = useState(true)

  const [examEditorOpen,setExamEditorOpen] = useState(false)
  const [editingExamId,setEditingExamId] = useState(null)
  const [examName,setExamName] = useState('')
  const [examDate,setExamDate] = useState(todayKey())
  const [examTime,setExamTime] = useState('')
  const [examPlace,setExamPlace] = useState('')

  const [notice,setNotice] = useState('')
  const today = todayKey()

  useEffect(() => {
    localStorage.setItem('tama-exam-data',JSON.stringify(store))
  },[store])

  useEffect(() => {
    const handler = e => {
      e.preventDefault()
      setInstallPrompt(e)
    }

    window.addEventListener('beforeinstallprompt',handler)

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js',{scope:'./'})
        .catch(err => console.error('Service Worker 注册失败：',err))
    }

    return () => window.removeEventListener('beforeinstallprompt',handler)
  },[])

  // 所有考试：原有考试 + 自定义考试
  const exams = useMemo(() => {
    const base = examList
      .map((exam,index) => {
        const id = `base-exam-${index}`
        if (store.deletedExams.includes(id)) return null
        return {
          ...exam,
          id,
          ...(store.examOverrides[id] || {}),
          isCustom:false
        }
      })
      .filter(Boolean)

    const custom = (store.customExams || []).map(exam => ({
      ...exam,
      isCustom:true
    }))

    return [...base,...custom].sort((a,b) =>
      a.date.localeCompare(b.date)
    )
  },[store.examOverrides,store.deletedExams,store.customExams])

  // 所有任务：原有任务 + 自定义任务
  const tasks = useMemo(() => {
    const base = []

    Object.entries(plan).forEach(([date,list]) => {
      list.forEach((item,index) => {
        const id = `base-${date}-${index}`
        if (store.deletedTasks.includes(id)) return

        const original = {
          id,
          name:item[0],
          description:item[1],
          duration:item[2],
          date
        }

        const changed = {
          ...original,
          ...(store.taskOverrides[id] || {})
        }

        if (changed.date === selected) {
          base.push({
            ...changed,
            isCustom:false,
            isEditable:true
          })
        }
      })
    })

    const custom = (store.custom?.[selected] || []).map(task => ({
      ...task,
      date:selected,
      description:task.description || '自定义复习任务',
      duration:task.startTime && task.endTime
        ? Math.max(0,timeToMinutes(task.endTime)-timeToMinutes(task.startTime))
        : Number(task.duration || 30),
      isCustom:true,
      isEditable:true
    }))

    return [...base,...custom].sort((a,b) =>
      (a.startTime || '').localeCompare(b.startTime || '')
    )
  },[selected,store.custom,store.taskOverrides,store.deletedTasks])

  const doneCount = Object.values(store.done || {}).filter(Boolean).length

  const totalCount =
    Object.values(plan).reduce((n,a) => n+a.length,0) -
    store.deletedTasks.length +
    Object.values(store.custom || {}).reduce((n,a) => n+a.length,0)

  const progress = Math.min(
    100,
    Math.round(doneCount / Math.max(totalCount,1) * 100)
  )

  const petStage = progress >= 70
    ? '成熟期'
    : progress >= 30
      ? '成长期'
      : '幼年期'

  const petMood = progress >= 70
    ? '今天也很可靠！'
    : progress >= 30
      ? '正在慢慢长大…'
      : '等你来陪我学习！'

  const dayTasksDone = tasks.filter(task =>
    !!store.done?.[task.id]
  ).length

  const upcoming = exams.filter(e => e.date >= today)

  const toggleTask = key => {
    setStore(s => ({
      ...s,
      done:{
        ...s.done,
        [key]:!s.done?.[key]
      }
    }))
  }

  const cancelNotification = async id => {
    if (!id) return
    try {
      await LocalNotifications.cancel({
        notifications:[{id:Number(id)}]
      })
    } catch (err) {
      console.log('取消提醒失败：',err)
    }
  }

  const scheduleNotification = async (name,date,time) => {
    const [year,month,day] = date.split('-').map(Number)
    const [hour,minute] = time.split(':').map(Number)
    const at = new Date(year,month-1,day,hour,minute,0)

    if (at.getTime() <= Date.now()) {
      throw new Error('提醒时间必须晚于当前时间')
    }

    let permission = await LocalNotifications.checkPermissions()

    if (permission.display !== 'granted') {
      permission = await LocalNotifications.requestPermissions()
    }

    if (permission.display !== 'granted') {
      throw new Error('没有获得通知权限，任务已保存，但不会弹出提醒')
    }

    const notificationId = makeNotifId()

    await LocalNotifications.schedule({
      notifications:[{
        id:notificationId,
        title:'糯米团子提醒你学习啦！',
        body:`现在开始：${name}`,
        schedule:{at},
        sound:'default'
      }]
    })

    return notificationId
  }

  const openAddTask = () => {
    setEditingId(null)
    setEditingBase(false)
    setTaskName('')
    setTaskDescription('')
    setTaskDate(selected)
    setTaskDuration('30')
    setStartTime('19:00')
    setEndTime('19:30')
    setRemind(true)
    setEditorOpen(true)
  }

  const openEditTask = task => {
    setEditingId(task.id)
    setEditingBase(!task.isCustom)
    setTaskName(task.name)
    setTaskDescription(task.description || '')
    setTaskDate(task.date || selected)
    setTaskDuration(String(task.duration || 30))
    setStartTime(task.startTime || '19:00')
    setEndTime(task.endTime || '19:30')
    setRemind(task.remind === true)
    setEditorOpen(true)
  }

  const saveTask = async () => {
    const name = taskName.trim()

    if (!name) {
      alert('请填写任务名称')
      return
    }

    if (!taskDate) {
      alert('请选择任务日期')
      return
    }

    if (!taskDuration || Number(taskDuration) <= 0) {
      alert('请填写正确的任务时长')
      return
    }

    if (remind && (!startTime || !endTime)) {
      alert('开启提醒时，请填写开始和结束时间')
      return
    }

    if (startTime && endTime &&
        timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      alert('结束时间必须晚于开始时间')
      return
    }

    let oldTask = null

    if (editingId) {
      if (editingBase) {
        const originalDate = editingId.split('-').slice(1,4).join('-')
        const index = Number(editingId.split('-').at(-1))
        const original = plan[originalDate]?.[index]
        oldTask = {
          ...(original ? {
            name:original[0],
            ...(store.taskOverrides[editingId] || {})
          } : {}),
          id:editingId
        }
      } else {
        Object.values(store.custom || {}).forEach(list => {
          const found = list.find(t => t.id === editingId)
          if (found) oldTask = found
        })
      }
    }

    let notifId = null

    if (oldTask?.notifId) {
      await cancelNotification(oldTask.notifId)
    }

    if (remind) {
      try {
        notifId = await scheduleNotification(name,taskDate,startTime)
      } catch (err) {
        setNotice(err.message || '提醒设置失败')
      }
    }

    const newTask = {
      id:editingId || makeId(),
      name,
      description:taskDescription.trim() || '自定义复习任务',
      duration:Number(taskDuration),
      date:taskDate,
      startTime:remind ? startTime : '',
      endTime:remind ? endTime : '',
      remind,
      notifId
    }

    setStore(s => {
      if (editingBase) {
        return {
          ...s,
          taskOverrides:{
            ...s.taskOverrides,
            [editingId]:newTask
          }
        }
      }

      const nextCustom = {...s.custom}

      Object.keys(nextCustom).forEach(date => {
        nextCustom[date] = (nextCustom[date] || [])
          .filter(t => t.id !== editingId)
      })

      nextCustom[taskDate] = [
        ...(nextCustom[taskDate] || []),
        newTask
      ]

      return {...s,custom:nextCustom}
    })

    setSelected(taskDate)
    setEditorOpen(false)
    setEditingId(null)
  }

  const deleteTask = async task => {
    if (!confirm(`确定删除「${task.name}」吗？`)) return

    await cancelNotification(task.notifId)

    setStore(s => {
      const nextDone = {...s.done}
      delete nextDone[task.id]

      if (!task.isCustom) {
        return {
          ...s,
          deletedTasks:[...new Set([...s.deletedTasks,task.id])],
          done:nextDone
        }
      }

      const nextCustom = {...s.custom}
      nextCustom[selected] = (nextCustom[selected] || [])
        .filter(t => t.id !== task.id)

      return {...s,custom:nextCustom,done:nextDone}
    })
  }

  const openAddExam = () => {
    setEditingExamId(null)
    setExamName('')
    setExamDate(selected)
    setExamTime('')
    setExamPlace('')
    setExamEditorOpen(true)
  }

  const openEditExam = exam => {
    setEditingExamId(exam.id)
    setExamName(exam.name)
    setExamDate(exam.date)
    setExamTime(exam.time || '')
    setExamPlace(exam.place || '')
    setExamEditorOpen(true)
  }

  const saveExam = () => {
    if (!examName.trim()) {
      alert('请填写考试名称')
      return
    }

    if (!examDate) {
      alert('请选择考试日期')
      return
    }

    const info = {
      name:examName.trim(),
      date:examDate,
      time:examTime,
      place:examPlace.trim()
    }

    setStore(s => {
      if (editingExamId?.startsWith('base-exam-')) {
        return {
          ...s,
          examOverrides:{
            ...s.examOverrides,
            [editingExamId]:info
          }
        }
      }

      if (editingExamId) {
        return {
          ...s,
          customExams:s.customExams.map(e =>
            e.id === editingExamId ? {...e,...info} : e
          )
        }
      }

      return {
        ...s,
        customExams:[
          ...s.customExams,
          {id:makeId(),...info}
        ]
      }
    })

    setExamEditorOpen(false)
  }

  const deleteExam = exam => {
    if (!confirm(`确定删除「${exam.name}」这场考试吗？`)) return

    setStore(s => {
      if (!exam.isCustom) {
        return {
          ...s,
          deletedExams:[...new Set([...s.deletedExams,exam.id])]
        }
      }

      return {
        ...s,
        customExams:s.customExams.filter(e => e.id !== exam.id)
      }
    })
  }

  const install = async () => {
    if (!installPrompt) {
      alert('请使用浏览器菜单中的“添加到主屏幕”安装。')
      return
    }

    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const reset = () => {
    if (!confirm('确定只清空所有打卡记录吗？考试和任务不会被删除。')) return
    setStore(s => ({...s,done:{}}))
  }

  const changeWeek = offset => {
    const d = new Date(weekStart+'T12:00:00')
    d.setDate(d.getDate()+offset*7)

    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`

    setWeekStart(key)
    setSelected(key)
  }

  const changeSelectedDate = key => {
    setSelected(key)
    const d = new Date(key+'T12:00:00')
    d.setDate(d.getDate()-d.getDay())
    setWeekStart(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)
  }

  const examHasDate = key => exams.some(e => e.date === key)

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <div className="eyebrow">MY LITTLE STUDY PET</div>
          <h1>考试日记 <span>♡</span></h1>
        </div>
        <button className="icon-btn" onClick={install} aria-label="安装应用">
          <Download size={19}/>
        </button>
      </header>

      <main>
        <section className="pet-card">
          <div className="pet-top">
            <span className="pill"><Sparkles size={13}/> {petStage}</span>
            <span className="day-label">认真生活，慢慢成长</span>
          </div>

          <div className="pet-scene">
            <div className="spark s1">✦</div>
            <div className="spark s2">✧</div>
            <div className="pet-device">
              <div className="screen">
                <img className="pet-art" src="./tama-chibi.png" alt="糯米团子"/>
              </div>
              <div className="device-buttons"><i></i><i></i><i></i></div>
            </div>
          </div>

          <div className="pet-name">糯米团子 <span>♡</span></div>
          <p className="pet-speech">“{petMood}”</p>

          <div className="stats">
            <div>
              <div className="stat-head">
                <span><Heart size={14}/> 成长值</span>
                <b>{progress}%</b>
              </div>
              <div className="bar">
                <i style={{width:`${progress}%`}}/>
              </div>
            </div>
            <div className="stat-mini">
              <span><Utensils size={14}/> 今日陪伴</span>
              <b>{dayTasksDone}/{tasks.length} 项</b>
            </div>
          </div>
        </section>

        <nav className="tabs">
          <button className={tab==='today'?'active':''} onClick={() => setTab('today')}>
            <PawPrint size={16}/> 今日任务
          </button>
          <button className={tab==='exams'?'active':''} onClick={() => setTab('exams')}>
            <CalendarDays size={16}/> 考试日历
          </button>
        </nav>

        {tab === 'today' ? (
          <section className="content-card">
            <div className="section-title">
              <div>
                <span className="eyebrow">DAILY QUEST</span>
                <h2>今天要做什么？</h2>
              </div>
              <span className="date-chip">{fmt(selected)}</span>
            </div>

            <div className="week-nav">
              <button aria-label="上一周" onClick={() => changeWeek(-1)}>
                <ChevronLeft size={15}/>
              </button>
              <span>
                {fmt(weekStart)} — {(() => {
                  const d = new Date(weekStart+'T12:00:00')
                  d.setDate(d.getDate()+6)
                  return fmt(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)
                })()}
              </span>
              <button aria-label="下一周" onClick={() => changeWeek(1)}>
                <ChevronRight size={15}/>
              </button>
            </div>

            <div className="date-strip">
              {Array.from({length:7},(_,i) => {
                const d = new Date(weekStart+'T12:00:00')
                d.setDate(d.getDate()+i)
                const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
                const weekdays = ['日','一','二','三','四','五','六']

                return (
                  <button key={key} className={selected===key?'chosen':''} onClick={() => setSelected(key)}>
                    <small>{weekdays[d.getDay()]}</small>
                    <b>{d.getDate()}</b>
                    <i className={examHasDate(key)?'has-exam':''}/>
                  </button>
                )
              })}
            </div>

            <div className="task-list">
              {tasks.length ? tasks.map(task => {
                const checked = !!store.done?.[task.id]

                return (
                  <div className={`task task-row ${checked?'checked':''}`} key={task.id}>
                    <button className="task-main" onClick={() => toggleTask(task.id)}>
                      <span className="check">
                        {checked ? <Check size={15}/> : null}
                      </span>
                      <span className="task-copy">
                        <b>{task.name}</b>
                        <small>{task.description}</small>
                        {task.startTime && (
                          <small className="task-time">
                            <Clock size={12}/>
                            {task.startTime} — {task.endTime}
                            {task.remind && <><Bell size={12}/> 提醒已开启</>}
                          </small>
                        )}
                      </span>
                      <span className="duration">{task.duration} min</span>
                    </button>

                    <div className="task-actions">
                      <button aria-label="编辑任务" onClick={() => openEditTask(task)}>
                        <Pencil size={15}/>
                      </button>
                      <button aria-label="删除任务" onClick={() => deleteTask(task)}>
                        <Trash2 size={15}/>
                      </button>
                    </div>
                  </div>
                )
              }) : (
                <div className="empty">这一天暂时没有安排，给自己一点休息时间吧 ☁</div>
              )}
            </div>

            <button className="add-task-button" onClick={openAddTask}>
              <Plus size={18}/> 添加自己的任务
            </button>

            <p className="tiny-note">
              原有任务和自定义任务都可以编辑、删除。打卡记录保存在当前设备。
            </p>
          </section>
        ) : (
          <section className="content-card">
            <div className="section-title">
              <div>
                <span className="eyebrow">EXAM COUNTDOWN</span>
                <h2>考试日历</h2>
              </div>
              <span className="date-chip">{upcoming.length} 场待考</span>
            </div>

            <button className="add-task-button" onClick={openAddExam}>
              <Plus size={18}/> 添加考试
            </button>

            <div className="exam-list">
              {exams.length ? exams.map((exam,index) => {
                const days = Math.ceil(
                  (new Date(exam.date+'T00:00:00') -
                  new Date(today+'T00:00:00')) / 86400000
                )

                const tone = exam.tone || ['pink','yellow','blue','green'][index%4]

                return (
                  <div className="exam-item exam-edit-row" key={exam.id}>
                    <div className={`exam-date ${tone}`}>
                      <b>{Number(exam.date.slice(8))}</b>
                      <small>{Number(exam.date.slice(5,7))}月</small>
                    </div>
                    <div className="exam-info">
                      <b>{exam.name}</b>
                      <small>
                        {exam.date < today
                          ? '已结束'
                          : days===0
                            ? '今天考试'
                            : days===1
                              ? '明天考试'
                              : `还有 ${days} 天`}
                        {exam.time ? ` · ${exam.time}` : ''}
                        {exam.place ? ` · ${exam.place}` : ''}
                      </small>
                    </div>
                    <div className="exam-actions">
                      <button aria-label="编辑考试" onClick={() => openEditExam(exam)}>
                        <Pencil size={15}/>
                      </button>
                      <button aria-label="删除考试" onClick={() => deleteExam(exam)}>
                        <Trash2 size={15}/>
                      </button>
                    </div>
                  </div>
                )
              }) : (
                <div className="empty">还没有考试安排，添加一场吧 ☁</div>
              )}
            </div>

            <div className="finished-note">
              <Check size={16}/> 已完成：六级、概率论、劳动经济学
            </div>
          </section>
        )}

        <section className="tip-card">
          <div className="tip-icon"><BookOpen size={19}/></div>
          <div>
            <b>团子的复习建议</b>
            <p>先保证眼前考试，再给财务管理和运筹学留出连续练习时间。每天完成一小步就很好。</p>
          </div>
        </section>
      </main>

      <footer>
        <span>♡ 糯米团子陪你备考</span>
        <button onClick={reset}>
          <RotateCcw size={13}/> 重置打卡
        </button>
      </footer>

      {editorOpen && (
        <div className="task-modal-backdrop">
          <div className="task-modal">
            <div className="task-modal-head">
              <h2>{editingId ? '编辑任务' : '添加新任务'}</h2>
              <button onClick={() => setEditorOpen(false)}><X size={20}/></button>
            </div>

            <label>任务名称</label>
            <input value={taskName} onChange={e => setTaskName(e.target.value)} placeholder="例如：复习财务管理第三章" maxLength={40}/>

            <label>任务说明</label>
            <input value={taskDescription} onChange={e => setTaskDescription(e.target.value)} placeholder="例如：整理公式和例题" maxLength={80}/>

            <label>安排日期</label>
            <input type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)}/>

            <label>预计时长（分钟）</label>
            <input type="number" min="1" value={taskDuration} onChange={e => setTaskDuration(e.target.value)}/>

            <div className="time-fields">
              <div>
                <label>开始时间</label>
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)}/>
              </div>
              <div>
                <label>结束时间</label>
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)}/>
              </div>
            </div>

            <label className="remind-option">
              <input type="checkbox" checked={remind} onChange={e => setRemind(e.target.checked)}/>
              <Bell size={16}/> 开始时间到点提醒我
            </label>

            <p className="modal-tip">开启提醒后，保存时会申请手机通知权限。若未授权，任务仍会保存。</p>

            <div className="modal-buttons">
              <button className="modal-cancel" onClick={() => setEditorOpen(false)}>取消</button>
              <button className="modal-save" onClick={saveTask}>保存任务</button>
            </div>
          </div>
        </div>
      )}

      {examEditorOpen && (
        <div className="task-modal-backdrop">
          <div className="task-modal">
            <div className="task-modal-head">
              <h2>{editingExamId ? '编辑考试' : '添加考试'}</h2>
              <button onClick={() => setExamEditorOpen(false)}><X size={20}/></button>
            </div>

            <label>考试名称</label>
            <input value={examName} onChange={e => setExamName(e.target.value)} placeholder="例如：下学期英语期末考试" maxLength={40}/>

            <label>考试日期</label>
            <input type="date" value={examDate} onChange={e => setExamDate(e.target.value)}/>

            <label>考试时间（选填）</label>
            <input type="time" value={examTime} onChange={e => setExamTime(e.target.value)}/>

            <label>考试地点（选填）</label>
            <input value={examPlace} onChange={e => setExamPlace(e.target.value)} placeholder="例如：教学楼 301" maxLength={50}/>

            <div className="modal-buttons">
              <button className="modal-cancel" onClick={() => setExamEditorOpen(false)}>取消</button>
              <button className="modal-save" onClick={saveExam}>保存考试</button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="notice-toast" onClick={() => setNotice('')}>
          {notice}　×
        </div>
      )}

      <style>{`
        .task-row {
          display:flex;
          align-items:center;
          gap:6px;
        }
        .task-main {
          flex:1;
          min-width:0;
          display:flex;
          align-items:center;
          gap:10px;
          border:0;
          background:transparent;
          color:inherit;
          text-align:left;
          padding:0;
          cursor:pointer;
        }
        .task-actions,.exam-actions {
          display:flex;
          gap:4px;
          flex-shrink:0;
        }
        .task-actions button,.exam-actions button,
        .task-modal-head button {
          border:0;
          background:transparent;
          color:#9b8290;
          padding:7px;
          cursor:pointer;
        }
        .task-time {
          display:flex;
          align-items:center;
          flex-wrap:wrap;
          gap:4px;
          margin-top:5px;
          color:#a17d91;
        }
        .add-task-button {
          width:100%;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:7px;
          padding:12px;
          margin-top:12px;
          border:1px dashed #dfa9bd;
          border-radius:13px;
          background:#fff7fa;
          color:#b56f8d;
          font-size:14px;
          cursor:pointer;
        }
        .task-modal-backdrop {
          position:fixed;
          inset:0;
          z-index:1000;
          display:flex;
          align-items:center;
          justify-content:center;
          padding:18px;
          background:rgba(55,35,48,.42);
        }
        .task-modal {
          width:100%;
          max-width:420px;
          max-height:90vh;
          overflow:auto;
          box-sizing:border-box;
          padding:22px;
          border-radius:20px;
          background:#fffafc;
          box-shadow:0 12px 40px rgba(60,30,45,.18);
        }
        .task-modal-head {
          display:flex;
          align-items:center;
          justify-content:space-between;
          margin-bottom:18px;
        }
        .task-modal-head h2 {
          margin:0;
       .task-modal-head h2 {
          margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />).-modal-head h2 {
          margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />).task-modal-head h2 {
          margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)task-modal-head h2 {
          margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)-modal-head h2 {
          margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)modal-head h2 {
          margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)margin:0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />):0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)0;
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />);
        }
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)}
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)}
      `}</style>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
