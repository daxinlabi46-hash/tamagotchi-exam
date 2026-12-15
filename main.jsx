import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  PawPrint, Heart, Utensils, BookOpen, CalendarDays, Sparkles,
  Check, Plus, RotateCcw, Download, Star, ChevronLeft, ChevronRight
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

const readStore = () => {
 try {
  return JSON.parse(localStorage.getItem('tama-exam-data') || '{}')
 } catch {
  return {}
 }
}

function App() {
 const [store, setStore] = useState(readStore)
 const [selected, setSelected] = useState(todayKey() < '2026-12-16' ? '2026-12-16' : todayKey())
 const [weekStart, setWeekStart] = useState('2026-12-16')
 const [tab, setTab] = useState('today')
 const [custom, setCustom] = useState('')
 const [installPrompt, setInstallPrompt] = useState(null)

 const today = todayKey()

 const tasks = useMemo(() => {
  const base = plan[selected] || []
  return [
   ...base,
   ...(store.custom?.[selected] || []).map(t => [t,'自定义复习任务',30])
  ]
 }, [selected, store.custom])

 const doneCount = Object.keys(store.done || {}).filter(k => store.done[k]).length
 const totalCount =
  Object.values(plan).reduce((n, a) => n + a.length, 0) +
  Object.values(store.custom || {}).reduce((n,a) => n + a.length, 0)

 const progress = Math.min(
  100,
  Math.round(doneCount / Math.max(totalCount,1) * 100)
 )

 const petStage = progress >= 70 ? '成熟期' : progress >= 30 ? '成长期' : '幼年期'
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
   navigator.serviceWorker.register('./sw.js', { scope: './' })
    .then(reg => {
     console.log('Service Worker 注册成功：', reg.scope)
    })
    .catch(err => {
     console.error('Service Worker 注册失败：', err)
    })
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

 const addTask = () => {
  if (!custom.trim()) return

  setStore(s => ({
   ...s,
   custom: {
    ...s.custom,
    [selected]: [
     ...(s.custom?.[selected] || []),
     custom.trim()
    ]
   }
  }))

  setCustom('')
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
  if (confirm('确定要清空本机保存的打卡记录吗？')) {
   setStore({})
  }
 }

 const upcoming = examList
  .filter(e => e.date >= today)
  .sort((a,b) => a.date.localeCompare(b.date))

 const dayTasksDone = tasks.filter((t,i) =>
  store.done?.[`${selected}-${i}-${t[0]}`]
 ).length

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
         alt="戴黑框眼镜、穿蓝白运动上衣的Q版糯米团子"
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
       <button
        aria-label="上一周"
        onClick={() => {
         const d = new Date(weekStart+'T12:00:00')
         d.setDate(d.getDate()-7)
         const k = d.toISOString().slice(0,10)
         setWeekStart(k)
         setSelected(k)
        }}
       >
        <ChevronLeft size={15}/>
       </button>

       <span>
        {fmt(weekStart)} — {fmt((() => {
         const d = new Date(weekStart+'T12:00:00')
         d.setDate(d.getDate()+6)
         return d.toISOString().slice(0,10)
        })())}
       </span>

       <button
        aria-label="下一周"
        onClick={() => {
         const d = new Date(weekStart+'T12:00:00')
         d.setDate(d.getDate()+7)
         const k = d.toISOString().slice(0,10)
         setWeekStart(k)
         setSelected(k)
        }}
       >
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
       {tasks.length ? tasks.map((t,i) => {
        const key = `${selected}-${i}-${t[0]}`
        const checked = !!store.done?.[key]

        return (
         <button
          className={`task ${checked?'checked':''}`}
          key={key}
          onClick={() => toggleTask(key)}
         >
          <span className="check">
           {checked ? <Check size={15}/> : null}
          </span>
          <span className="task-copy">
           <b>{t[0]}</b>
           <small>{t[1]}</small>
          </span>
          <span className="duration">{t[2]} min</span>
         </button>
        )
       }) : (
        <div className="empty">
         这一天暂时没有安排，给自己一点休息时间吧 ☁
        </div>
       )}
      </div>

      <div className="add-row">
       <input
        value={custom}
        onChange={e => setCustom(e.target.value)}
        onKeyDown={e => e.key==='Enter'&&addTask()}
        placeholder="添加一个自己的小任务…"
       />
       <button onClick={addTask}><Plus size={18}/></button>
      </div>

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
       {upcoming.map((e,i) => {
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
     <RotateCcw size={13}/> 重置打卡
    </button>
   </footer>
  </div>
 )
}

createRoot(document.getElementById('root')).render(<App />)
