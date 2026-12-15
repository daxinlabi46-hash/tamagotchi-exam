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

const fmt = d => `${Number(d.slice(5,7))}月${Number(d.slice(8,10))}日`

// 兼容旧版：旧自定义任务是字符串，新版改为对象
const readStore = () => {
 try {
  const data = JSON.parse(localStorage.getItem('tama-exam-data') || '{}')
  const custom = {}

  Object.entries(data.custom || {}).forEach(([date, list]) => {
   custom[date] = (list || []).map((item, index) => {
    if (typeof item === 'string') {
     return {
      id: `old-${date}-${index}`,
      name: item,
      startTime: '',
      endTime: '',
      remind: false,
      notifId: null
     }
    }
    return item
   })
  })

  return { ...data, custom, done: data.done || {} }
 } catch {
  return { custom:{}, done:{} }
 }
}

const makeId = () =>
 `task-${Date.now()}-${Math.random().toString(36).slice(2,8)}`

const makeNotifId = () =>
 Math.floor(Date.now() % 2000000000) + 1

const timeToMinutes = time => {
 if (!time) return 0
 const [h,m] = time.split(':').map(Number)
 return h * 60 + m
}

function App() {
 const [store, setStore] = useState(readStore)
 const [selected, setSelected] = useState(
  todayKey() < '2026-12-16' ? '2026-12-16' : todayKey()
 )
 const [weekStart, setWeekStart] = useState('2026-12-16')
 const [tab, setTab] = useState('today')
 const [installPrompt, setInstallPrompt] = useState(null)

 const [editorOpen, setEditorOpen] = useState(false)
 const [editingId, setEditingId] = useState(null)
 const [taskName, setTaskName] = useState('')
 const [taskDate, setTaskDate] = useState(todayKey())
 const [startTime, setStartTime] = useState('19:00')
 const [endTime, setEndTime] = useState('19:30')
 const [remind, setRemind] = useState(true)

 const [notice, setNotice] = useState('')

 const today = todayKey()

 const customTasks = store.custom?.[selected] || []

 const tasks = useMemo(() => {
  const base = (plan[selected] || []).map((t,i) => ({
   id: `base-${selected}-${i}`,
   name: t[0],
   description: t[1],
   duration: t[2],
   isCustom: false
  }))

  const custom = (store.custom?.[selected] || []).map(t => ({
   ...t,
   description: '自定义复习任务',
   duration: t.startTime && t.endTime
    ? Math.max(0, timeToMinutes(t.endTime) - timeToMinutes(t.startTime))
    : 30,
   isCustom: true
  }))

  return [...base, ...custom]
 }, [selected, store.custom])

 const doneCount = Object.values(store.done || {})
  .filter(Boolean).length

 const totalCount =
  Object.values(plan).reduce((n,a) => n + a.length, 0) +
  Object.values(store.custom || {}).reduce((n,a) => n + a.length, 0)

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

 useEffect(() => {
  localStorage.setItem('tama-exam-data', JSON.stringify(store))
 }, [store])

 useEffect(() => {
  const handler = e => {
   e.preventDefault()
   setInstallPrompt(e)
  }

  window.addEventListener('beforeinstallprompt', handler)

  if ('serviceWorker' in navigator) {
   navigator.serviceWorker.register('./sw.js', { scope:'./' })
    .catch(err => console.error('Service Worker 注册失败：', err))
  }

  return () => {
   window.removeEventListener('beforeinstallprompt', handler)
  }
 }, [])

 const toggleTask = key => {
  setStore(s => ({
   ...s,
   done: {
    ...s.done,
    [key]: !s.done?.[key]
   }
  }))
 }

 const openAdd = () => {
  setEditingId(null)
  setTaskName('')
  setTaskDate(selected)
  setStartTime('19:00')
  setEndTime('19:30')
  setRemind(true)
  setEditorOpen(true)
 }

 const openEdit = task => {
  setEditingId(task.id)
  setTaskName(task.name)
  setTaskDate(selected)
  setStartTime(task.startTime || '19:00')
  setEndTime(task.endTime || '19:30')
  setRemind(task.remind !== false)
  setEditorOpen(true)
 }

 const cancelNotification = async id => {
  if (!id) return
  try {
   await LocalNotifications.cancel({
    notifications: [{ id:Number(id) }]
   })
  } catch (err) {
   console.log('取消提醒：', err)
  }
 }

 const scheduleNotification = async (id, name, date, time) => {
  const [year,month,day] = date.split('-').map(Number)
  const [hour,minute] = time.split(':').map(Number)
  const at = new Date(year, month-1, day, hour, minute, 0)

  if (at.getTime() <= Date.now()) {
   throw new Error('提醒时间必须晚于当前时间')
  }

  let permission = await LocalNotifications.checkPermissions()

  if (permission.display !== 'granted') {
   permission = await LocalNotifications.requestPermissions()
  }

  if (permission.display !== 'granted') {
   throw new Error('你没有允许通知权限，任务已保存，但不会弹出提醒')
  }

  const notificationId = makeNotifId()

  await LocalNotifications.schedule({
   notifications: [{
    id: notificationId,
    title: '糯米团子提醒你学习啦！',
    body: `现在开始：${name}`,
    schedule: { at },
    sound: 'default'
   }]
  })

  return notificationId
 }

 const saveTask = async () => {
  const name = taskName.trim()

  if (!name) {
   alert('请先填写任务名称')
   return
  }

  if (!taskDate || !startTime || !endTime) {
   alert('请填写日期、开始时间和结束时间')
   return
  }

  if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
   alert('结束时间必须晚于开始时间')
   return
  }

  const oldTask = editingId
   ? (store.custom?.[selected] || []).find(t => t.id === editingId)
   : null

  let notifId = oldTask?.notifId || null

  if (oldTask?.notifId) {
   await cancelNotification(oldTask.notifId)
   notifId = null
  }

  if (remind) {
   try {
    notifId = await scheduleNotification(
     makeNotifId(), name, taskDate, startTime
    )
   } catch (err) {
    setNotice(err.message || '通知设置失败')
    notifId = null
   }
  }

  const newTask = {
   id: editingId || makeId(),
   name,
   startTime,
   endTime,
   remind,
   notifId
  }

  setStore(s => {
   const nextCustom = { ...s.custom }
   const oldList = [...(nextCustom[taskDate] || [])]

   if (editingId) {
    // 编辑时允许把任务移动到另一个日期
    Object.keys(nextCustom).forEach(date => {
     nextCustom[date] = (nextCustom[date] || [])
      .filter(t => t.id !== editingId)
    })
   }

   nextCustom[taskDate] = editingId
    ? [...(nextCustom[taskDate] || []), newTask]
    : [...oldList, newTask]

   return { ...s, custom:nextCustom }
  })

  setSelected(taskDate)
  setEditorOpen(false)
  setEditingId(null)
 }

 const deleteTask = async task => {
  if (!confirm(`确定删除「${task.name}」吗？`)) return

  await cancelNotification(task.notifId)

  setStore(s => {
   const nextCustom = { ...s.custom }
   nextCustom[selected] = (nextCustom[selected] || [])
    .filter(t => t.id !== task.id)

   const nextDone = { ...s.done }
   delete nextDone[task.id]

   return { ...s, custom:nextCustom, done:nextDone }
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

 const reset = async () => {
  if (!confirm('确定要清空本机保存的打卡记录和自定义任务吗？')) return

  try {
   const pending = await LocalNotifications.getPending()
   if (pending.notifications.length) {
    await LocalNotifications.cancel({
     notifications: pending.notifications.map(n => ({ id:n.id }))
    })
   }
  } catch (err) {
   console.log(err)
  }

  setStore({ custom:{}, done:{} })
 }

 const upcoming = examList
  .filter(e => e.date >= today)
  .sort((a,b) => a.date.localeCompare(b.date))

 const dayTasksDone = tasks.filter(t =>
  !!store.done?.[t.id]
 ).length

 const changeWeek = offset => {
  const d = new Date(weekStart + 'T12:00:00')
  d.setDate(d.getDate() + offset * 7)
  const key = d.toISOString().slice(0,10)
  setWeekStart(key)
  setSelected(key)
 }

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
      <span className="day-label">12月冲刺中</span>
     </div>

     <div className="pet-scene">
      <div className="spark s1">✦</div>
      <div className="spark s2">✧</div>
      <div className="pet-device">
       <div className="screen">
        <img
         className="pet-art"
         src="./tama-chibi.png"
         alt="糯米团子"
        />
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
     <button
      className={tab==='today'?'active':''}
      onClick={() => setTab('today')}
     >
      <PawPrint size={16}/> 今日任务
     </button>
     <button
      className={tab==='exams'?'active':''}
      onClick={() => setTab('exams')}
     >
      <CalendarDays size={16}/> 考试日历
     </button>
    </nav>

    {tab==='today' ? (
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
         return fmt(d.toISOString().slice(0,10))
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

        const key =
         `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`

        const weekdays = ['日','一','二','三','四','五','六']

        return (
         <button
          key={key}
          className={selected===key?'chosen':''}
          onClick={() => setSelected(key)}
         >
          <small>{weekdays[d.getDay()]}</small>
          <b>{d.getDate()}</b>
          <i className={examList.some(e => e.date===key)?'has-exam':''}/>
         </button>
        )
       })}
      </div>

      <div className="task-list">
       {tasks.length ? tasks.map(task => {
        const checked = !!store.done?.[task.id]

        return (
         <div
          className={`task task-row ${checked?'checked':''}`}
          key={task.id}
         >
          <button
           className="task-main"
           onClick={() => toggleTask(task.id)}
          >
           <span className="check">
            {checked ? <Check size={15}/> : null}
           </span>

           <span className="task-copy">
            <b>{task.name}</b>
            <small>{task.description}</small>
            {task.isCustom && (
             <small className="task-time">
              <Clock size={12}/>
              {task.startTime || '未设置'}
              {task.endTime ? ` — ${task.endTime}` : ''}
              {task.remind && <><Bell size={12}/> 提醒已开启</>}
             </small>
            )}
           </span>

           <span className="duration">
            {task.duration} min
           </span>
          </button>

          {task.isCustom && (
           <div className="task-actions">
            <button
             aria-label="编辑任务"
             onClick={() => openEdit(task)}
            >
             <Pencil size={15}/>
            </button>
            <button
             aria-label="删除任务"
             onClick={() => deleteTask(task)}
            >
             <Trash2 size={15}/>
            </button>
           </div>
          )}
         </div>
        )
       }) : (
        <div className="empty">
         这一天暂时没有安排，给自己一点休息时间吧 ☁
        </div>
       )}
      </div>

      <button className="add-task-button" onClick={openAdd}>
       <Plus size={18}/> 添加自己的任务
      </button>

      <p className="tiny-note">
       完成任务就给糯米团子增加成长值。打卡记录只保存在当前设备。
      </p>
     </section>
    ) : (
     <section className="content-card">
      <div className="section-title">
       <div>
        <span className="eyebrow">EXAM COUNTDOWN</span>
        <h2>接下来的考试</h2>
       </div>
       <span className="date-chip">{upcoming.length} 场待考</span>
      </div>

      <div className="exam-list">
       {upcoming.map(e => {
        const days = Math.ceil(
         (new Date(e.date+'T00:00:00') -
          new Date(today+'T00:00:00')) / 86400000
        )

        return (
         <div className="exam-item" key={e.date}>
          <div className={`exam-date ${e.tone}`}>
           <b>{Number(e.date.slice(8))}</b>
           <small>12月</small>
          </div>
          <div className="exam-info">
           <b>{e.name}</b>
           <small>
            {days===0?'今天考试':days===1?'明天考试':`还有 ${days} 天`}
           </small>
          </div>
          <Star size={16} className="exam-star"/>
         </div>
        )
       })}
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
      <p>
       先保证眼前考试，再给财务管理和运筹学留出连续练习时间。每天完成一小步就很好。
      </p>
     </div>
    </section>
   </main>

   <footer>
    <span>♡ 糯米团子陪你备考</span>
    <button onClick={reset}>
     <RotateCcw size={13}/> 重置记录
    </button>
   </footer>

   {editorOpen && (
    <div className="task-modal-backdrop">
     <div className="task-modal">
      <div className="task-modal-head">
       <h2>{editingId ? '编辑任务' : '添加新任务'}</h2>
       <button onClick={() => setEditorOpen(false)}>
        <X size={20}/>
       </button>
      </div>

      <label>任务名称</label>
      <input
       value={taskName}
       onChange={e => setTaskName(e.target.value)}
       placeholder="例如：复习财务管理第三章"
       maxLength={40}
      />

      <label>安排日期</label>
      <input
       type="date"
       value={taskDate}
       onChange={e => setTaskDate(e.target.value)}
      />

      <div className="time-fields">
       <div>
        <label>开始时间</label>
        <input
         type="time"
         value={startTime}
         onChange={e => setStartTime(e.target.value)}
        />
       </div>
       <div>
        <label>结束时间</label>
        <input
         type="time"
         value={endTime}
         onChange={e => setEndTime(e.target.value)}
        />
       </div>
      </div>

      <label className="remind-option">
       <input
        type="checkbox"
        checked={remind}
        onChange={e => setRemind(e.target.checked)}
       />
       <Bell size={16}/> 开始时间到点提醒我
      </label>

      <p className="modal-tip">
       开启提醒后，保存时会申请手机通知权限。若未授权，任务仍会保存。
      </p>

      <div className="modal-buttons">
       <button
        className="modal-cancel"
        onClick={() => setEditorOpen(false)}
       >
        取消
       </button>
       <button className="modal-save" onClick={saveTask}>
        保存任务
       </button>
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
    .task-actions {
     display:flex;
     gap:4px;
     flex-shrink:0;
    }
    .task-actions button,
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
     color:#694d5b;
     font-size:20px;
    }
    .task-modal > label,
    .time-fields label {
     display:block;
     margin:13px 0 7px;
     color:#806576;
     font-size:13px;
     font-weight:600;
    }
    .task-modal input:not([type="checkbox"]) {
     width:100%;
     min-height:42px;
     box-sizing:border-box;
     padding:9px 11px;
     border:1px solid #ead5df;
     border-radius:10px;
     outline:none;
     background:white;
     color:#594451;
     font:inherit;
    }
    .task-modal input:focus {
     border-color:#d99ab4;
    }
    .time-fields {
     display:grid;
     grid-template-columns:1fr 1fr;
     gap:12px;
    }
    .remind-option {
     display:flex !important;
     align-items:center;
     gap:8px;
     margin-top:18px !important;
     cursor:pointer;
    }
    .remind-option input {
     width:17px;
     height:17px;
     accent-color:#d78eac;
    }
    .modal-tip {
     margin:9px 0;
     color:#a38c99;
     font-size:12px;
     line-height:1.6;
    }
    .modal-buttons {
     display:flex;
     gap:10px;
     margin-top:20px;
    }
    .modal-buttons button {
     flex:1;
     padding:12px;
     border:0;
     border-radius:11px;
     font-size:14px;
     cursor:pointer;
    }
    .modal-cancel {
     background:#f4edf1;
     color:#846c79;
    }
    .modal-save {
     background:#e9b5c9;
     color:#704c5d;
     font-weight:600;
    }
    .notice-toast {
     position:fixed;
     z-index:1200;
     left:16px;
     right:16px;
     bottom:24px;
     padding:13px 16px;
     border-radius:12px;
     background:#684f60;
     color:white;
     font-size:13px;
     text-align:center;
     cursor:pointer;
    }
   `}</style>
  </div>
 )
}

createRoot(document.getElementById('root')).render(<App />)
