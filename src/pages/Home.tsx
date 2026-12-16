import { useEffect, useState } from 'react'
import {
  Trophy,
  Flame,
  Clock,
  Award,
  HelpCircle,
  Play as PlayIcon,
  CheckCircle2,
  ChevronRight,
  Zap,
  Compass
} from 'lucide-react'
import Avatar from '../components/Avatar'
import ChannelMark from '../components/ChannelMark'
import DiscoverChannelCard from '../components/DiscoverChannelCard'
import useDiscoverChannels from '../hooks/useDiscoverChannels'
import { api } from '../api'
import type { Board, Channel, Me, QuizSummary } from '../types'

export default function Home({
  me,
  onPlay,
  onLeaderboard,
  onDiscover,
}: {
  me: Me
  onPlay: (id: string) => void
  onLeaderboard: (channelId?: string, global?: boolean) => void
  onDiscover: () => void
}) {
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null)
  const [channels, setChannels] = useState<Channel[] | null>(null)
  const [globalBoard, setGlobalBoard] = useState<Board | null>(null)
  const [err, setErr] = useState('')
  const { data: discover, error: discoverErr } = useDiscoverChannels()

  useEffect(() => {
    api.quizzes().then(setQuizzes).catch((e) => setErr(e.message))
    api.channels().then(setChannels).catch((e) => setErr(e.message))
    api.globalLeaderboard().then(setGlobalBoard).catch((e) => setErr(e.message))
  }, [])

  const first = me.user.name.split(' ')[0]

  return (
    <div className="page home-page">
      {/* User Greeting Hero */}
      <div className="home-hero">
        <div className="row between">
          <div className="row" style={{ gap: 12 }}>
            <Avatar name={me.user.name} url={me.user.photo_url} size={48} />
            <div>
              <h1 className="home-greeting">Hi, {first} 👋</h1>
              <p className="home-sub">Climb the leaderboard with every kickoff.</p>
            </div>
          </div>
          <div className="matchday-pill">
            <span className="live-dot" />
            <Flame size={13} className="flame-icon" />
            <span>MATCHDAY</span>
          </div>
        </div>
      </div>

      {/* Today's Standing Card */}
      <div className="card home-standing-card">
        <div className="row between standing-header">
          <div className="row" style={{ gap: 8 }}>
            <Trophy size={17} className="accent-icon" />
            <b>Today's Record</b>
          </div>
          <button className="link standing-link-btn" onClick={() => onLeaderboard()}>
            <span>Leaderboard</span>
            <ChevronRight size={15} />
          </button>
        </div>

        <div className="stats home-stats-grid">
          <div className="stat home-stat-box">
            <div className="stat-meta">
              <Zap size={15} className="stat-icon-zap" />
              <span>Points Earned</span>
            </div>
            <b>{me.today.points}</b>
          </div>

          <div className="stat home-stat-box">
            <div className="stat-meta">
              <Trophy size={15} className="stat-icon-trophy" />
              <span>Channel leagues</span>
            </div>
            <b>{me.today.channels}</b>
            <span className="stat-subtext">
              {me.today.channels === 1 ? 'leaderboard today' : 'leaderboards today'}
            </span>
          </div>
        </div>
      </div>

      <div className="home-leagues-heading">
        <div><h2>Your leagues</h2><p className="small muted">Global and channel standings are tracked separately.</p></div>
        <button className="link" onClick={() => onLeaderboard()}>All <ChevronRight size={15} /></button>
      </div>
      <button className="home-league-row card global-home-league-row" onClick={() => onLeaderboard(undefined, true)}>
        <span className="channel-icon" style={{ color: 'var(--gold, #facc15)' }}><Trophy size={19} /></span>
        <span className="grow home-league-name">
          <b>Global League</b>
          <small>{globalBoard?.me ? `Rank #${globalBoard.me.rank} of ${globalBoard.players}` : globalBoard?.players ? `${globalBoard.players} players · play to join` : 'Play a global quiz to join'}</small>
        </span>
        <b className="home-league-score">{globalBoard?.me?.points ?? 0} <small>pts</small></b>
        <ChevronRight size={17} className="muted" />
      </button>
      {channels === null ? (
        <div className="card home-leagues-empty"><div className="spinner-ring sm" /><span className="small muted">Loading your channel leagues…</span></div>
      ) : channels.length === 0 ? (
        <div className="card home-leagues-empty">
          <Trophy size={18} className="muted" />
          <span className="small muted">Play a channel quiz to join its daily leaderboard.</span>
        </div>
      ) : channels.map((channel) => (
        <button className="home-league-row card" key={channel.id} onClick={() => onLeaderboard(channel.id)}>
          <ChannelMark channel={channel} />
          <span className="grow home-league-name"><b>{channel.title}</b><small>{channel.rank ? `Rank #${channel.rank} of ${channel.players}` : 'Not ranked today'}</small></span>
          <b className="home-league-score">{channel.points} <small>pts</small></b>
          <ChevronRight size={17} className="muted" />
        </button>
      ))}

      <div className="home-leagues-heading discover-section-heading">
        <div>
          <div className="discover-section-eyebrow"><Compass size={13} /> OPEN TO EVERYONE</div>
          <h2>Discover channel leagues</h2>
          <p className="small muted">Fresh quizzes from public channels, posted today.</p>
        </div>
        <button className="link" onClick={onDiscover}>Explore all <ChevronRight size={15} /></button>
      </div>
      {discoverErr && <div className="notice err">{discoverErr}</div>}
      {!discover && !discoverErr && (
        <div className="card home-leagues-empty"><div className="spinner-ring sm" /><span className="small muted">Finding today’s active leagues…</span></div>
      )}
      {discover?.channels.length === 0 && (
        <div className="card home-leagues-empty">
          <Compass size={18} className="muted" />
          <span className="small muted">No channels have posted a quiz today. Check back after the next post.</span>
        </div>
      )}
      {discover?.channels.slice(0, 3).map((channel) => (
        <DiscoverChannelCard channel={channel} key={channel.id} />
      ))}

      {/* Live Quizzes Section */}
      <div className="section-header-row">
        <div className="row" style={{ gap: 8 }}>
          <h2 style={{ margin: 0 }}>Live Quizzes</h2>
          <span className="count-bubble">{quizzes?.length ?? 0}</span>
        </div>
      </div>

      {err && <div className="notice err">{err}</div>}
      {quizzes === null && !err && (
        <div className="empty loading-state-inline">
          <div className="spinner-ring sm" />
          <span>Scouting live matches…</span>
        </div>
      )}
      {quizzes?.length === 0 && (
        <div className="empty empty-state-box">
          <Clock size={28} className="muted" style={{ marginBottom: 8 }} />
          <p>No quiz is live right now.</p>
          <span className="small muted">The next fixture will be announced in the channel.</span>
        </div>
      )}

      {quizzes?.map((q) => (
        <div className="card quiz-fixture-card" key={q.id}>
          <div className="fixture-main-col grow">
            <div className="fixture-badge-row">
              <span className="fixture-meta-tag">
                <HelpCircle size={12} />
                {q.question_count} {q.question_count === 1 ? 'question' : 'questions'}
              </span>
              <span className="fixture-meta-tag">
                <Clock size={12} />
                {q.max_seconds}s
              </span>
              <span className="fixture-meta-tag">
                Closes at daily reset
              </span>
              {q.channel_name && (
                <span className="fixture-meta-tag channel-quiz-tag">{q.channel_name}</span>
              )}
              {!q.channel_id && <span className="fixture-meta-tag gold">Global League</span>}
              <span className="fixture-meta-tag gold">
                <Award size={12} />
                Up to {q.total_points} pts
              </span>
            </div>

            <div className="fixture-title">{q.title}</div>
          </div>

          <div className="fixture-action-col">
            {q.played ? (
              <button className="btn ghost sm fixture-btn-played" onClick={() => onPlay(q.id)}>
                <CheckCircle2 size={14} />
                <span>{q.score} pts</span>
              </button>
            ) : (
              <button className="btn sm fixture-btn-play" onClick={() => onPlay(q.id)}>
                <PlayIcon size={14} fill="currentColor" />
                <span>Play</span>
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
