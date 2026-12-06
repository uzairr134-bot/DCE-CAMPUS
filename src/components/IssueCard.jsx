import { assetUrl } from '../api.js'

function statusClass(status) {
  return status.toLowerCase()
}

function IssueCard({ issue, currentUser, onResolve, onOpen }) {
  const canResolve = currentUser?.role === 'student'
    && String(currentUser.id) === String(issue.reportedById)
    && issue.status !== 'Resolved'

  return (
    <article
      className="issue"
      onClick={onOpen}
      onKeyDown={(event) => {
        if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
          event.preventDefault()
          onOpen?.()
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open report: ${issue.title}`}
      style={{ cursor: 'pointer' }}
    >
      <div className="issue-top">
        <span className={`badge ${statusClass(issue.status)}`}>{issue.status}</span>
        <span className={`badge ${issue.priority === 'High' ? 'high' : 'reported'}`}>{issue.priority}</span>
      </div>
      <h3>{issue.title}</h3>
      <p>📍 {issue.location}</p>
      <p className="issue-category">{issue.category}</p>
      {issue.photoUrl && (
        <div style={{ position: 'relative' }}>
          <img className="issue-photo" src={assetUrl(issue.photoUrl)} alt={`Photo for ${issue.title}`} />
          <a
            href={assetUrl(issue.photoUrl)}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'rgba(0,0,0,0.72)',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '6px',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: '700'
            }}
          >
            ⛶ Full Screen
          </a>
        </div>
      )}
      {canResolve && (
        <button
          className="primary issue-resolve"
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onResolve(issue.id)
          }}
        >
          Mark as resolved
        </button>
      )}
    </article>
  )
}

export default IssueCard
