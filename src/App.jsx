import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'

// ============================================
// 1. Mouse Glow Hook
// ============================================
function MouseGlow() {
  const glowRef = useRef(null)
  useEffect(() => {
    const handleMove = (e) => {
      if (glowRef.current) {
        glowRef.current.style.left = e.clientX + 'px'
        glowRef.current.style.top = e.clientY + 'px'
      }
    }
    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])
  return <div ref={glowRef} className="mouse-glow" />
}

// ============================================
// 2. Typewriter Hook
// ============================================
function useTypewriter(text, speed = 80, delay = 500) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    let i = 0
    let timeout
    const start = () => {
      timeout = setTimeout(function type() {
        if (i < text.length) {
          setDisplayed(text.slice(0, i + 1))
          i++
          timeout = setTimeout(type, speed)
        } else {
          setDone(true)
        }
      }, delay)
    }
    start()
    return () => clearTimeout(timeout)
  }, [text, speed, delay])
  return [displayed, done]
}

// ============================================
// 3. Counter Hook
// ============================================
function useCounter(end, duration = 1500, start = 0, trigger = false) {
  const [value, setValue] = useState(start)
  useEffect(() => {
    if (!trigger) return
    let startTime = null
    let raf
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.floor(start + (end - start) * eased))
      if (progress < 1) raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [trigger, end, duration, start])
  return value
}

// ============================================
// 4. 3D Tilt Hook
// ============================================
function useTilt() {
  const ref = useRef(null)
  const handleMove = useCallback((e) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    ref.current.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-3px)`
  }, [])
  const handleLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = ''
  }, [])
  return { ref, onMouseMove: handleMove, onMouseLeave: handleLeave }
}

// ============================================
// SVG Icons
// ============================================
const Icons = {
  arrow: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  mail: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M2 6l7 4 7-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  ),
  phone: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M6.5 2H4a1 1 0 00-1 1c0 7.18 5.82 13 13 13a1 1 0 001-1v-2.5l-3-1.5-1.5 1.5a9 9 0 01-5-5l1.5-1.5L6.5 2z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  wechat: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M7.5 3C4.46 3 2 5.01 2 7.5c0 1.38.65 2.62 1.68 3.54L3 13l2.08-1.04c.74.22 1.52.34 2.32.35" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 8c-2.21 0-4 1.57-4 3.5S9.79 15 12 15c.67 0 1.3-.14 1.86-.39L16 15.5l-.62-1.86C16.23 12.78 17 11.46 17 10c0-1.93-1.79-3.5-4-3.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="5.5" cy="7" r="0.5" fill="currentColor"/>
      <circle cx="8.5" cy="7" r="0.5" fill="currentColor"/>
      <circle cx="10.5" cy="10" r="0.5" fill="currentColor"/>
      <circle cx="13.5" cy="10" r="0.5" fill="currentColor"/>
    </svg>
  ),
  location: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 1.5C6.24 1.5 4 3.74 4 6.5 4 10.88 9 16.5 9 16.5s5-5.62 5-10c0-2.76-2.24-5-5-5z" stroke="currentColor" strokeWidth="1.3"/>
      <circle cx="9" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.3"/>
    </svg>
  ),
  linkedin: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="2" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M6 8v5M6 5.5v.01M10 13v-3a1.5 1.5 0 013 0v3M10 8v5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
}

// ============================================
// Intersection Observer Hook
// ============================================
function useInView(options = {}) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12, ...options })

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return [ref, isVisible]
}

// ============================================
// NAV
// ============================================
function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollTo = useCallback((id) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  return (
    <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-logo" onClick={() => scrollTo('top')} style={{ cursor: 'pointer' }}>
        <span className="dot" />
        王超
      </div>
      <ul className="nav-links">
        <li><a href="#about" onClick={(e) => { e.preventDefault(); scrollTo('about') }}>关于</a></li>
        <li><a href="#projects" onClick={(e) => { e.preventDefault(); scrollTo('projects') }}>项目</a></li>
        <li><a href="#skills" onClick={(e) => { e.preventDefault(); scrollTo('skills') }}>优势</a></li>
        <li><a href="#contact" onClick={(e) => { e.preventDefault(); scrollTo('contact') }}>联系</a></li>
      </ul>
    </nav>
  )
}

// ============================================
// HERO
// ============================================
function Hero() {
  const scrollTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }, [])
  const [line1, line1Done] = useTypewriter('驱动智能驾驶', 100, 600)
  const [line2] = useTypewriter('从技术到量产', 100, 1800)

  return (
    <section className="hero">
      <div className="hero-video-bg">
        <div className="fallback-bg" />
      </div>
      <div className="hero-overlay" />

      <div className="hero-content">
        <div className="hero-badge">
          <span className="badge-dot" />
          智能驾驶 · 商务总监 · 12年行业深耕
        </div>
        <h1 className="hero-title">
          {line1}<br />{line2}<span className="typewriter-cursor" />
        </h1>
        <p className="hero-subtitle">
          12年汽车行业经验，累计主导签约超1亿元，<br />
          从0到1完成多款智驾产品前装量产，覆盖10+家主机厂。
        </p>
        <div className="hero-cta-group">
          <button className="btn-primary" onClick={() => scrollTo('contact')}>
            <span>联系我</span> <span>{Icons.arrow}</span>
          </button>
          <button className="btn-secondary" onClick={() => scrollTo('projects')}>
            <span>查看项目</span> <span>{Icons.arrow}</span>
          </button>
        </div>
      </div>

      <div className="hero-scroll-hint">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>
    </section>
  )
}

// ============================================
// ABOUT
// ============================================
function About() {
  const [ref, visible] = useInView()
  const years = useCounter(12, 1500, 0, visible)
  const amount = useCounter(1, 1500, 0, visible)
  const oems = useCounter(10, 1500, 0, visible)
  const units = useCounter(6, 1500, 0, visible)

  return (
    <section id="about" className="section" ref={ref}>
      <div className={`fade-in ${visible ? 'visible' : ''}`}>
        <div className="section-label">About Me</div>
        <h2 className="section-title">关于我</h2>
        <p className="section-desc">
          专注智能驾驶商业化落地，兼具技术纵深与商业操盘能力。
        </p>
      </div>

      <div className={`about-grid fade-in ${visible ? 'visible' : ''}`} style={{ transitionDelay: '0.15s' }}>
        <div className="about-image-wrapper">
          <div className="about-image">
            <img src={`${import.meta.env.BASE_URL}images/avatar.jpg`} alt="王超" />
          </div>
          <div className="about-image-accent" />
        </div>

        <div className="about-right">
          <div className="about-text">
            <p>
              12年汽车行业经验，专注智能驾驶商业化落地。累计主导商务签约超1亿元，
              从0到1完成多款智驾产品前装量产，具备产品定义→主机厂合作→L4车辆改制全链条操盘能力。
            </p>
            <p>
              深耕座舱域与智驾域产品规划与系统架构，拥有10+家主机厂合作关系，
              覆盖江铃、依维柯、中车、陕汽、三一、解放、宇通、长安、阿维塔、北汽、比亚迪、东风、红旗等主流车企。
            </p>
            <p>
              L4自动驾驶车辆改制全流程经验——选型→标定→域控集成→线控改装→调试，
              覆盖乘用车、商用车、特种车辆。
            </p>
          </div>

          <div className="about-contact-row">
            <div className="about-contact-item">
              <div className="about-contact-icon">{Icons.phone}</div>
              <div>
                <div className="about-contact-label">Phone</div>
                <div className="about-contact-value">133-8114-1826</div>
              </div>
            </div>
            <div className="about-contact-item">
              <div className="about-contact-icon">{Icons.mail}</div>
              <div>
                <div className="about-contact-label">Email</div>
                <div className="about-contact-value">juwangyunke@163.com</div>
              </div>
            </div>
            <div className="about-contact-item">
              <div className="about-contact-icon">{Icons.wechat}</div>
              <div>
                <div className="about-contact-label">WeChat</div>
                <div className="about-contact-value">617375541</div>
              </div>
            </div>
            <div className="about-contact-item">
              <div className="about-contact-icon">{Icons.location}</div>
              <div>
                <div className="about-contact-label">Location</div>
                <div className="about-contact-value">北京·朝阳区</div>
              </div>
            </div>
          </div>

          <div className="about-stats">
            <div className="stat-card">
              <div className="stat-number">{years}<span className="stat-suffix">年</span></div>
              <div className="stat-label">汽车行业经验</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{amount}<span className="stat-suffix">亿+</span></div>
              <div className="stat-label">累计签约金额</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{oems}<span className="stat-suffix">+</span></div>
              <div className="stat-label">主机厂合作</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{units}<span className="stat-suffix">万套</span></div>
              <div className="stat-label">量产装车</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================================
// PROJECTS
// ============================================
const projectsData = [
  {
    id: 1,
    title: '单目一体机AEB · 前装量产',
    desc: '从0到1推动单目一体机AEB产品从设计到量产。覆盖南京依维柯、江铃晶马、中车电动、陕汽重卡、三一重工、广汽日野、厦门金龙等7家主机厂。累计定点12个车型，预测量产规模15万套/年。',
    tags: ['AEB', '前装量产', '7家主机厂', '15万套/年'],
    icon: '🚗',
    featured: true,
  },
  {
    id: 2,
    title: '双目一体机/模组 · 宇通客车',
    desc: '根据宇通客车需求开展双目产品售前演示与功能定义，协同算法团队参与客户联合开发，输出双目产品功能规范（含GOD、限高等差异化功能），目标SOP 2026年Q3，覆盖宇通全系客车。',
    tags: ['双目感知', '宇通客车', '舱驾一体'],
    icon: '📡',
  },
  {
    id: 3,
    title: '双目魔毯全地形 · 长安/阿维塔',
    desc: '基于东风猛士、比亚迪云辇、吉利翼真等魔毯项目经验，拓展长安工程总院、长安科技与阿维塔科技三家客户。一期POC已完成，北汽越野魔毯预研启动。',
    tags: ['魔毯悬架', '全地形识别', 'POC'],
    icon: '🏔️',
  },
  {
    id: 4,
    title: 'L4自动驾驶车辆改制',
    desc: '主导L4自动驾驶车辆改制商务对接，推动Robobus、无人配送、港口/矿山无人运输等场景落地。已完成3个改制项目，形成可复用的车辆改制方案与商务模式。',
    tags: ['L4自动驾驶', 'Robobus', '无人配送'],
    icon: '🤖',
    featured: true,
  },
  {
    id: 5,
    title: '三目模组预研 · 宇通J6M',
    desc: '利用公司已有产品资源撬动宇通客车三目+J6M预研，模组采用18基线产品，相较比亚迪自研三目模组测距精度更优。项目预算约500万元，已进入样件开发阶段。',
    tags: ['三目模组', '预研', '500万'],
    icon: '🔬',
  },
  {
    id: 6,
    title: '比亚迪应用生态定制',
    desc: '比亚迪特殊车机系统需求下的车机端应用定制方案。制定SOR、搭建12人团队，解决跨系统技术适配难题，开发周期200天，覆盖16款车型，成功交付。',
    tags: ['比亚迪', '车机生态', '16款车型'],
    icon: '📱',
  },
]

function Projects() {
  const [ref, visible] = useInView()

  return (
    <section id="projects" className="section" ref={ref}>
      <div className={`fade-in ${visible ? 'visible' : ''}`}>
        <div className="section-label">Selected Projects</div>
        <h2 className="section-title">精选项目</h2>
        <p className="section-desc">
          从产品定义到前装量产，从L4改制到商业化落地，每一个项目都是技术与商业的深度结合。
        </p>
      </div>

      <div className={`projects-grid stagger-children ${visible ? 'visible' : ''}`}>
        {projectsData.map((project, i) => (
          <TiltCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  )
}

function TiltCard({ project, index }) {
  const tilt = useTilt()
  return (
    <div
      className={`project-card ${project.featured ? 'featured' : ''}`}
      style={{ transitionDelay: `${index * 0.08}s` }}
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
    >
      <div className="project-info">
        <div className="project-index">0{index + 1}</div>
        <div className="project-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="project-tag">{tag}</span>
          ))}
        </div>
        <h3 className="project-title">{project.title}</h3>
        <p className="project-desc">{project.desc}</p>
      </div>
    </div>
  )
}

// ============================================
// EXPERIENCE TIMELINE
// ============================================
const experienceData = [
  {
    company: '元橡科技（北京）有限公司',
    role: '商务总监',
    period: '2024/01 — 至今',
    highlights: [
      '一体机前装量产：覆盖江铃、依维柯、中车、陕汽、三一、解放等6+家主机厂，累计签约约6,000万元，量产装车约6万套',
      '项目攻坚：完成魔毯全地形识别、双目GOD限高、机器人模组集成等6个项目',
      'L4商业化：主导L4自动驾驶车辆改制，推动Robobus、无人配送、港口/矿山无人运输等场景落地',
      '平台管理：负责数据闭环平台、新一代高阶智驾城市NOA平台的全生命周期产品管理',
    ],
  },
  {
    company: '国汽大有时空科技（安庆）有限公司',
    role: '售前解决方案',
    period: '2022/08 — 2024/01',
    highlights: [
      '制定公司级智驾域产品战略，建立地图与定位数字底座，定义四个智驾域产品线，服务7家客户',
      '主导L4车辆改制、融合定位、实时建图及数据闭环车端方案',
      '关键项目：智己汽车地图采集工具交付、蔚来海外PPP-RTK定位方案预研、奇瑞雄狮L4车辆改制',
    ],
  },
  {
    company: '蘑菇车联',
    role: '售前解决方案',
    period: '2018/07 — 2022/07',
    highlights: [
      '负责智慧交通、V2X、L4自动驾驶、车载应用四大业务线，主导12个项目，累计签约约3,000万元',
      '自动驾驶线：比亚迪"汉"车路协同、奇瑞物流车L4改造、依维柯L4等',
      '智能座舱线：东风/力帆/奔腾/江淮/奇瑞/比亚迪/长安等10+车型车载应用项目',
    ],
  },
]

function Experience() {
  const [ref, visible] = useInView()

  return (
    <section id="experience" className="section" ref={ref}>
      <div className={`fade-in ${visible ? 'visible' : ''}`}>
        <div className="section-label">Experience</div>
        <h2 className="section-title">职业经历</h2>
        <p className="section-desc">
          12年深耕汽车行业，从售前解决方案到商务总监，持续创造商业价值。
        </p>
      </div>

      <div className="timeline">
        {experienceData.map((exp, i) => (
          <div
            key={exp.company}
            className={`timeline-item fade-in ${visible ? 'visible' : ''}`}
            style={{ transitionDelay: `${0.15 + i * 0.12}s` }}
          >
            <div className="timeline-dot" />
            <div className="timeline-content">
              <div className="timeline-header">
                <div>
                  <div className="timeline-company">{exp.company}</div>
                  <div className="timeline-role">{exp.role}</div>
                </div>
                <div className="timeline-period">{exp.period}</div>
              </div>
              <ul className="timeline-list">
                {exp.highlights.map((h, j) => (
                  <li key={j}>{h}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ============================================
// SKILLS
// ============================================
const skillsData = [
  {
    icon: '🎯',
    title: '前装量产操盘',
    desc: '从0到1主导多款智驾产品前装量产，覆盖产品定义→主机厂合作→SOP全流程，累计定点12+车型。',
    tags: ['产品定义', '主机厂合作', 'SOP管理'],
  },
  {
    icon: '🔬',
    title: 'L4车辆改制全链路',
    desc: '选型→标定→域控集成→线控改装→调试，覆盖乘用车、商用车、特种车辆，已完成3个改制项目。',
    tags: ['域控集成', '线控改装', '标定调试'],
  },
  {
    icon: '🤝',
    title: '大客户商务拓展',
    desc: '10+家主机厂合作关系，覆盖江铃/依维柯/中车/陕汽/三一/解放/宇通/长安/阿维塔/北汽/比亚迪/东风/红旗。',
    tags: ['大客户管理', '商务谈判', '客户网络'],
  },
  {
    icon: '📊',
    title: '产品战略与规划',
    desc: '深耕座舱域与智驾域产品规划与系统架构，具备产品定义到商业化落地的全链条操盘能力。',
    tags: ['产品规划', '系统架构', '商业化'],
  },
  {
    icon: '👥',
    title: '资源整合与跨部门协同',
    desc: '资源整合能力与跨部门协同能力并进，创业经历带来的成本意识，具备0→1产品商业化能力。',
    tags: ['资源整合', '跨部门协同', '成本控制'],
  },
  {
    icon: '🛠️',
    title: '效率工具专家',
    desc: '精通Excel高级分析、RPA中级、AI Agent应用开发（Claude Code/CodeX/Hermes），独立完成方案与BP撰写。',
    tags: ['Excel/RPA', 'AI Agent', '方案撰写'],
  },
]

function Skills() {
  const [ref, visible] = useInView()

  return (
    <section id="skills" className="section" ref={ref}>
      <div className={`fade-in ${visible ? 'visible' : ''}`}>
        <div className="section-label">Core Strengths</div>
        <h2 className="section-title">核心优势</h2>
        <p className="section-desc">
          技术纵深 × 商业操盘 × 客户网络，三位一体的智驾商务竞争力。
        </p>
      </div>

      <div className={`skills-grid stagger-children ${visible ? 'visible' : ''}`}>
        {skillsData.map((skill, i) => (
          <div
            key={skill.title}
            className="skill-card"
            style={{ transitionDelay: `${i * 0.06}s` }}
          >
            <div className="skill-icon">{skill.icon}</div>
            <h3 className="skill-title">{skill.title}</h3>
            <p className="skill-desc">{skill.desc}</p>
            <div className="skill-tags">
              {skill.tags.map((tag) => (
                <span key={tag} className="skill-tag">{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

// ============================================
// CONTACT
// ============================================
function Contact() {
  const [ref, visible] = useInView()
  const navigate = useNavigate()
  const [showWechat, setShowWechat] = useState(false)

  return (
    <section id="contact" className="contact-section" ref={ref}>
      <div className="contact-bg-glow glow-1" />
      <div className="contact-bg-glow glow-2" />

      {/* WeChat QR Modal */}
      {showWechat && (
        <div className="qr-modal-overlay" onClick={() => setShowWechat(false)}>
          <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
            <button className="qr-modal-close" onClick={() => setShowWechat(false)}>✕</button>
            <img src={`${import.meta.env.BASE_URL}images/wechat-qr.jpg`} alt="微信二维码" className="qr-modal-img" />
            <p className="qr-modal-text">扫码添加微信</p>
          </div>
        </div>
      )}

      <div className={`contact-inner fade-in ${visible ? 'visible' : ''}`}>
        <div className="section-label" style={{ justifyContent: 'center' }}>Get in Touch</div>
        <h2 className="contact-title">
          让我们聊聊<br />下一个可能
        </h2>
        <p className="contact-desc">
          无论是技术合作、项目咨询还是行业交流，<br />
          都欢迎随时联系我，期待与你的碰撞。
        </p>

        <div className="contact-links">
          <a href="tel:+861****1826" className="contact-link">
            <span className="link-icon">{Icons.phone}</span>
            133-8114-1826
          </a>
          <a href="mailto:juwangyunke@163.com" className="contact-link">
            <span className="link-icon">{Icons.mail}</span>
            juwangyunke@163.com
          </a>
          <a className="contact-link" onClick={() => setShowWechat(true)} style={{ cursor: 'pointer' }}>
            <span className="link-icon">{Icons.wechat}</span>
            微信扫码添加
          </a>
          <a className="contact-link" onClick={() => navigate('/works')} style={{ cursor: 'pointer' }}>
            <span className="link-icon">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="3" y="2" width="12" height="14" rx="2" stroke="currentColor" strokeWidth="1.3"/>
                <path d="M7 7h4M7 10h4M7 13h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </span>
            查看作品集
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        © 2026 王超 · 智能驾驶商务总监
      </div>
    </section>
  )
}

// ============================================
// SIDE SCROLL NAV
// ============================================
const sideNavSections = [
  { id: 'top', label: '首页' },
  { id: 'about', label: '关于' },
  { id: 'experience', label: '经历' },
  { id: 'projects', label: '项目' },
  { id: 'skills', label: '优势' },
  { id: 'contact', label: '联系' },
]

function SideNav() {
  const [active, setActive] = useState('top')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.5)

      const sections = sideNavSections.map(s => ({
        id: s.id,
        el: s.id === 'top' ? null : document.getElementById(s.id),
      }))

      const scrollY = window.scrollY + window.innerHeight / 3

      for (let i = sections.length - 1; i >= 0; i--) {
        if (sections[i].id === 'top' && scrollY < window.innerHeight) {
          setActive('top')
          break
        }
        if (sections[i].el && sections[i].el.offsetTop <= scrollY) {
          setActive(sections[i].id)
          break
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleClick = (id) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className={`side-nav ${visible ? 'visible' : ''}`}>
      {sideNavSections.map((s) => (
        <button
          key={s.id}
          className={`side-nav-item ${active === s.id ? 'active' : ''}`}
          onClick={() => handleClick(s.id)}
          title={s.label}
        >
          <span className="side-nav-dot" />
          <span className="side-nav-label">{s.label}</span>
        </button>
      ))}
    </div>
  )
}

// ============================================
// MAIN APP
// ============================================
function App() {
  return (
    <>
      <div className="noise-overlay" />
      <MouseGlow />
      <Nav />
      <SideNav />
      <Hero />
      <div className="divider" />
      <About />
      <div className="divider" />
      <Experience />
      <div className="divider" />
      <Projects />
      <div className="divider" />
      <Skills />
      <Contact />
    </>
  )
}

export default App
