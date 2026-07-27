import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const BASE = import.meta.env.BASE_URL

const worksData = [
  {
    id: 1,
    title: 'Metoak智能驾驶视觉全栈解决方案',
    desc: 'Metoak品牌宣讲版方案，面向客户与合作伙伴的智能驾驶视觉全栈解决方案展示。',
    tags: ['Metoak', '视觉方案', '全栈方案'],
    thumbnail: `${BASE}works/thumbs/metoak-solution.png`,
    file: `${BASE}works/pdf/metoak-solution.pdf`,
    year: '2025',
  },
  {
    id: 2,
    title: 'AEBS行业调研报告',
    desc: '自动紧急制动系统（AEBS）行业深度调研，覆盖市场格局、技术路线、法规标准及竞争分析。',
    tags: ['AEBS', '行业调研', '市场分析'],
    thumbnail: `${BASE}works/thumbs/aebs-report.png`,
    file: `${BASE}works/pdf/aebs-report.pdf`,
    year: '2025',
  },
  {
    id: 3,
    title: '模型训练解决方案指南',
    desc: 'AI模型训练全流程解决方案，涵盖数据准备、训练策略、部署优化及最佳实践指南。',
    tags: ['模型训练', 'AI方案', '解决方案'],
    thumbnail: `${BASE}works/thumbs/model-training.png`,
    file: `${BASE}works/pdf/model-training.pdf`,
    year: '2025',
  },
  {
    id: 4,
    title: '末端物流新范式：无人配送车车云一体化系统',
    desc: '无人配送车场景下的车云一体化系统方案，覆盖车辆改制、云端调度、运营闭环。',
    tags: ['无人配送', '车云一体', 'L4物流'],
    thumbnail: `${BASE}works/thumbs/delivery-vehicle.png`,
    file: `${BASE}works/pdf/delivery-vehicle.pdf`,
    year: '2024',
  },
  {
    id: 5,
    title: '蘑菇车联解决方案·暨长城汽车专案',
    desc: '蘑菇车联智慧交通解决方案，含V2X、车路协同、自动驾驶及长城汽车合作专案。',
    tags: ['蘑菇车联', 'V2X', '智慧交通'],
    thumbnail: `${BASE}works/thumbs/mogu-solution.png`,
    file: `${BASE}works/pdf/mogu-solution.pdf`,
    year: '2020',
  },
  {
    id: 6,
    title: '遇见元橡，发现精彩',
    desc: '元橡科技品牌宣传与产品亮点展示，面向潜在客户与合作伙伴。',
    tags: ['元橡科技', '品牌宣传', '产品亮点'],
    thumbnail: `${BASE}works/thumbs/yuanxiang-intro.png`,
    file: `${BASE}works/pdf/yuanxiang-intro.pdf`,
    year: '2025',
  },
]

export { worksData }

export default function PortfolioWorks() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [ref, setRef] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => { window.scrollTo(0, 0) }, [])

  useEffect(() => {
    if (!ref) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold: 0.1 }
    )
    obs.observe(ref)
    return () => obs.disconnect()
  }, [ref])

  const allTags = ['all', ...new Set(worksData.flatMap(w => w.tags))]
  const filtered = filter === 'all' ? worksData : worksData.filter(w => w.tags.includes(filter))

  return (
    <div className="works-page">
      <header className="works-header">
        <div className="works-header-inner">
          <button className="works-back" onClick={() => navigate('/')}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M12 3L6 9l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>返回首页</span>
          </button>
          <div className="works-header-title">
            <div className="section-label" style={{ marginBottom: 8 }}>Portfolio</div>
            <h1>作品集</h1>
            <p>智能驾驶 · 商务方案 · 产品规划 · 行业调研</p>
          </div>
        </div>
      </header>

      <div className="works-filter">
        {allTags.slice(0, 8).map(tag => (
          <button
            key={tag}
            className={`works-filter-btn ${filter === tag ? 'active' : ''}`}
            onClick={() => setFilter(tag)}
          >
            {tag === 'all' ? '全部' : tag}
          </button>
        ))}
      </div>

      <div className="works-grid" ref={setRef}>
        {filtered.map((work, i) => (
          <div
            key={work.id}
            className={`works-card fade-in ${visible ? 'visible' : ''}`}
            style={{ transitionDelay: `${i * 0.08}s` }}
          >
            <div className="works-card-thumb" onClick={() => navigate(`/viewer/${work.id}`)} style={{ cursor: 'pointer' }}>
              <img src={work.thumbnail} alt={work.title} />
              <div className="works-card-year">{work.year}</div>
              <div className="works-card-overlay">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="2"/>
                  <path d="M13 10l8 6-8 6V10z" fill="currentColor"/>
                </svg>
                <span>点击浏览</span>
              </div>
            </div>
            <div className="works-card-body">
              <div className="works-card-tags">
                {work.tags.map(tag => (
                  <span key={tag} className="works-card-tag">{tag}</span>
                ))}
              </div>
              <h3 className="works-card-title">{work.title}</h3>
              <p className="works-card-desc">{work.desc}</p>
              <a className="works-card-link" onClick={() => navigate(`/viewer/${work.id}`)}>
                查看作品
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            </div>
          </div>
        ))}
      </div>

      <div className="works-footer">
        <button className="works-back-bottom" onClick={() => navigate('/')}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M12 3L6 9l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          返回首页
        </button>
        <span className="works-footer-note">仅展示部分作品，文件压缩上传，如需全部文件请与我联系</span>
        <span>© 2026 王超 · 作品集</span>
      </div>
    </div>
  )
}
