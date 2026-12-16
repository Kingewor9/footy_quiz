export interface Player {
  id: number
  name: string
  username?: string | null
  photo_url?: string | null
}
export interface Me {
  user: Player
  is_admin: boolean
  today: { points: number; channels: number; rank?: number | null; players?: number }
}
export interface QuizSummary {
  id: string
  title: string
  question_count: number
  total_points: number
  max_seconds: number
  posted_at: string
  played: boolean
  score: number | null
  channel_id?: string | null
  channel_name?: string | null
}
export interface Question {
  id: string
  type: 'poll' | 'text' | 'image'
  text: string
  image_url?: string | null
  answer_mode: 'options' | 'text'
  options: string[]
  points: number
}
export interface StartedQuiz {
  id: string
  title: string
  questions: Question[]
  max_seconds: number
  elapsed_ms: number
}
export interface QuestionResult {
  id: string
  text: string
  correct: boolean
  points: number
  max: number
  your_answer: string
  correct_answer: string
}
export interface QuizResult {
  quiz_id: string
  title: string
  points: number
  max_points: number
  correct_count: number
  total: number
  time_ms: number
  results: QuestionResult[]
  rank: number | null
  players: number
  boosted?: boolean
}
export interface BoardRow {
  rank: number
  user_id: number
  name: string
  username?: string | null
  photo_url?: string | null
  points: number
  time_ms: number
  move: 'up' | 'down' | 'same' | 'new'
  delta: number
}
export interface Board {
  day: string
  is_today: boolean
  resets_at: string
  rows: BoardRow[]
  me: BoardRow | null
  players: number
  channel?: Channel
}
export interface Channel {
  id: string
  title: string
  username?: string | null
  logo_url?: string | null
  rank?: number | null
  points?: number
  players?: number
}
export interface DiscoverChannel extends Pick<Channel, 'id' | 'title' | 'username' | 'logo_url'> {
  quizzes_today: number
}
export interface DiscoverChannels {
  channels: DiscoverChannel[]
  resets_at: string
}
export interface AdminQuiz {
  id: string
  title: string
  status: 'draft' | 'scheduled' | 'live' | 'publishing' | 'cancelled'
  question_count: number
  max_seconds: number
  posted_at: string | null
  players: number
  notify_error: string | null
  notify_attempted?: number
  notify_sent?: number
  notify_failed?: number
}
export interface ImportQuizSummary {
  id: string
  title: string
  question_count: number
  max_seconds: number
  created_at: string
}
export interface ImportQuizOutcome {
  id: string
  status: 'live'
  title: string
  notified: boolean
  error: string | null
}
export interface Analytics {
  total_players: number
  players_today: number
  plays_today: number
  quizzes_live: number
  channels_connected: number
  daily: { day: string; players: number; plays: number }[]
  quizzes: { id: string; title: string; started: number; players: number; avg_score_pct: number; avg_time_ms: number; completion_pct: number }[]
}
export interface QuestionPayload {
  type: 'poll' | 'text' | 'image'
  text: string
  image_url?: string
  answer_mode: 'options' | 'text'
  options: string[]
  correct_index?: number
  accepted: string[]
  points: number
}
export interface CreateOutcome {
  id: string
  status: 'live' | 'draft'
  notified: boolean
  error: string | null
  attempted?: number
  sent?: number
  failed?: number
  errors?: { user_id: number; error: string }[]
}
export interface QuizPayload {
  title: string
  max_seconds: number
  status?: 'live' | 'draft'
  channel_id?: string
  questions: QuestionPayload[]
}
export interface ImportQuizPayload {
  title: string
  max_seconds: number
  questions: QuestionPayload[]
}

export interface WinnerCardDay {
  day: string
  label: string
  status: 'sent' | 'draft' | 'unsent' | 'no_plays'
  players: number
  sent_at: string | null
}

export interface WinnerCardData {
  day: string
  day_label: string
  channel_name?: string | null
  has_data: boolean
  players: number
  winner: {
    user_id: number
    name: string
    points: number
    time_ms: number
    photo_url?: string | null
  } | null
  second: {
    user_id: number
    name: string
    points: number
    time_ms: number
  } | null
  third: {
    user_id: number
    name: string
    points: number
    time_ms: number
  } | null
  caption: string
  card_image?: string
  status: 'ready' | 'draft' | 'sent' | 'none'
  sent_at?: string | null
  delivery?: { attempted: number; sent: number; failed: number } | null
  message?: string
}

export interface BroadcastMessagePayload {
  text: string
  image_url?: string
  button_text?: string
  button_url?: string
}

export interface BroadcastOutcome {
  attempted: number
  sent: number
  failed: number
  errors: { user_id: number; error: string }[]
}
