import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header.jsx'
import EmergencyBar from '../components/EmergencyBar.jsx'
import StatCard from '../components/StatCard.jsx'
import IssueCard from '../components/IssueCard.jsx'
import Modal from '../components/Modal.jsx'
import { api, assetUrl } from '../api.js'

function Home({ currentUser, onLogout, showToast }) {
  const navigate = useNavigate()
  const [issues, setIssues] = useState([])
  const [issueFilter, setIssueFilter] = useState('All')
  const [activeIssueId, setActiveIssueId] = useState(null)
  const reportsRef = useRef(null)

  useEffect(() => {
    if (!currentUser) {
      navigate('/login')
      return
    }
    api.getIssues().then(setIssues).catch(() => setIssues([]))
  }, [currentUser])

  async function resolveIssue(id) {
    try {
      const updatedIssue = await api.resolveIssue(id)
      setIssues((currentIssues) => currentIssues.map((issue) => issue.id === updatedIssue.id ? updatedIssue : issue))
      showToast('Issue marked as resolved.')
    } catch (requestError) {
      showToast(requestError.message)
    }
  }

  if (!currentUser) return null

  const openCount = issues.filter((i) => i.status !== 'Resolved').length
  const highCount = issues.filter((i) => i.priority === 'High' && i.status !== 'Resolved').length
  const resolvedCount = issues.filter((i) => i.status === 'Resolved').length
  const assignedCount = issues.filter((i) => i.status === 'Assigned').length
  const totalCount = issues.length
  const visibleIssues = issueFilter === 'All' ? issues : issues.filter((issue) => issueFilter === 'Open' ? issue.status !== 'Resolved' : issue.status === issueFilter)
  const recentIssues = visibleIssues.slice(0, 4)
  const activeIssue = issues.find((issue) => issue.id === activeIssueId) || null
  const canResolveActiveIssue = activeIssue && currentUser.role === 'student' && String(currentUser.id) === String(activeIssue.reportedById) && activeIssue.status !== 'Resolved'

  function goToAdminFiltered(filter) {
    navigate('/admin', { state: { filter } })
  }

  function showIssueFilter(filter) {
    setIssueFilter(filter)
    requestAnimationFrame(() => reportsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function openIssue(issue) {
    setActiveIssueId(issue.id)
  }

  return (
    <div>
      <Header currentUser={currentUser} onLogout={onLogout} />
      <EmergencyBar />
      <main className="page">
        <section className="hero">
          <div>
            <h1>Better campus, one report at a time</h1>
            <p>Spotted something broken or unsafe on campus? Let us know and we'll get it fixed.</p>
          </div>
          <button className="primary" onClick={() => navigate('/report')}>Report an issue</button>
        </section>

        <div className="cards">
          <StatCard label="Open issues" value={openCount} onClick={() => showIssueFilter('Open')} />
          <StatCard label="High priority" value={highCount} onClick={() => showIssueFilter('High')} />
          <StatCard label="Resolved issues" value={resolvedCount} onClick={() => showIssueFilter('Resolved')} />
          <StatCard label="Assigned issues" value={assignedCount} onClick={() => showIssueFilter('Assigned')} />
          <StatCard label="Total issues" value={totalCount} onClick={() => showIssueFilter('All')} />
        </div>

        <div className="section-head" ref={reportsRef}>
          <h2>{issueFilter === 'All' ? 'Recent campus reports' : `${issueFilter} issues`}</h2>
        </div>
        <div className="issues-grid">
          {recentIssues.length === 0 && <p>No reports have been filed yet.</p>}
          {recentIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} currentUser={currentUser} onResolve={resolveIssue} onOpen={() => openIssue(issue)} />
          ))}
        </div>
      </main>

      {activeIssue && (
        <Modal onClose={() => setActiveIssueId(null)}>
          <h2>{activeIssue.title}</h2>
          <div className="detail-grid">
            <div className="detail-item"><small>Status</small>{activeIssue.status}</div>
            <div className="detail-item"><small>Priority</small>{activeIssue.priority}</div>
            <div className="detail-item"><small>Location</small>{activeIssue.location}</div>
            <div className="detail-item"><small>Category</small>{activeIssue.category}</div>
          </div>
          <p>{activeIssue.description}</p>
          {activeIssue.photoUrl && (
            <a href={assetUrl(activeIssue.photoUrl)} target="_blank" rel="noreferrer" aria-label="Open report photo full screen">
              <img className="issue-photo" src={assetUrl(activeIssue.photoUrl)} alt={`Photo for ${activeIssue.title}`} style={{ maxHeight: 'none', maxWidth: '100%', objectFit: 'contain', cursor: 'zoom-in' }} />
              <span>Open photo full screen ↗</span>
            </a>
          )}
          {canResolveActiveIssue ? (
            <button className="primary issue-resolve" type="button" onClick={() => resolveIssue(activeIssue.id)}>Mark as resolved</button>
          ) : activeIssue.status === 'Resolved' ? (
            <p>This issue is marked as resolved.</p>
          ) : currentUser.role === 'student' ? (
            <p>Only the student who filed this report can mark it resolved.</p>
          ) : null}
        </Modal>
      )}
    </div>
  )
}

export default Home
