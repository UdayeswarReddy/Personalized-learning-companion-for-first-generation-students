"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import {
  Trophy,
  Swords,
  Brain,
  Timer,
  Star,
  Crown,
  Medal,
  Award,
  Zap,
  CheckCircle2,
  XCircle,
  ChevronRight,
  ArrowRight,
  RotateCcw,
  Target,
  TrendingUp,
  Flame,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

/* ──────────────────────── types ──────────────────────── */

interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctIndex: number
  category: string
  difficulty: "easy" | "medium" | "hard"
}

interface PlayerRank {
  rank: number
  name: string
  title: string
  titleColor: string
  points: number
  streak: number
  badge: React.ElementType
  isYou?: boolean
}

type ArenaTab = "compete" | "improve" | "scorecard"

/* ──────────────────────── data ──────────────────────── */

const COMPETE_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "What does the 'useState' hook return in React?",
    options: [
      "A single state value",
      "An array with state and setter",
      "An object with state methods",
      "A promise of the state",
    ],
    correctIndex: 1,
    category: "React",
    difficulty: "easy",
  },
  {
    id: 2,
    question: "Which HTTP method is idempotent?",
    options: ["POST", "PATCH", "PUT", "None of the above"],
    correctIndex: 2,
    category: "Backend",
    difficulty: "medium",
  },
  {
    id: 3,
    question: "What is the time complexity of binary search?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
    correctIndex: 1,
    category: "DSA",
    difficulty: "easy",
  },
  {
    id: 4,
    question: "In CSS Grid, what does 'fr' stand for?",
    options: ["Frame", "Fraction", "Free", "Frequency"],
    correctIndex: 1,
    category: "CSS",
    difficulty: "easy",
  },
  {
    id: 5,
    question: "What does CORS stand for?",
    options: [
      "Cross-Origin Resource Sharing",
      "Cross-Origin Request Service",
      "Client-Origin Resource System",
      "Cross-Object Resource Sharing",
    ],
    correctIndex: 0,
    category: "Web",
    difficulty: "medium",
  },
]

const IMPROVE_QUESTIONS: QuizQuestion[] = [
  {
    id: 101,
    question: "Which React hook is used for side effects?",
    options: ["useMemo", "useEffect", "useCallback", "useRef"],
    correctIndex: 1,
    category: "React",
    difficulty: "easy",
  },
  {
    id: 102,
    question: "What is the virtual DOM in React?",
    options: [
      "A direct copy of the browser DOM",
      "A lightweight JS representation of the real DOM",
      "A CSS rendering engine",
      "A server-side DOM",
    ],
    correctIndex: 1,
    category: "React",
    difficulty: "medium",
  },
  {
    id: 103,
    question: "Which command initializes a new Node.js project?",
    options: ["node start", "npm init", "node create", "npm new"],
    correctIndex: 1,
    category: "Node.js",
    difficulty: "easy",
  },
  {
    id: 104,
    question: "What does 'async/await' simplify in JavaScript?",
    options: ["Loop iterations", "Promise handling", "Variable scoping", "Type checking"],
    correctIndex: 1,
    category: "JavaScript",
    difficulty: "medium",
  },
  {
    id: 105,
    question: "What HTTP status code means 'Not Found'?",
    options: ["200", "301", "404", "500"],
    correctIndex: 2,
    category: "Web",
    difficulty: "easy",
  },
]

const RANK_TITLES: { min: number; title: string; color: string; badge: React.ElementType }[] = [
  { min: 5000, title: "Streak Breaker", color: "text-chart-4", badge: Crown },
  { min: 3500, title: "Pro", color: "text-primary", badge: Trophy },
  { min: 2000, title: "Elite", color: "text-accent", badge: Medal },
  { min: 1000, title: "Scholar", color: "text-chart-3", badge: Award },
  { min: 500, title: "Apprentice", color: "text-muted-foreground", badge: Star },
  { min: 0, title: "Beginner", color: "text-muted-foreground", badge: Star },
]

function getRankInfo(points: number) {
  return RANK_TITLES.find((r) => points >= r.min) || RANK_TITLES[RANK_TITLES.length - 1]
}

const INITIAL_LEADERBOARD: PlayerRank[] = [
  { rank: 1, name: "Alex Chen", title: "Streak Breaker", titleColor: "text-chart-4", points: 5200, streak: 28, badge: Crown },
  { rank: 2, name: "Maria Silva", title: "Pro", titleColor: "text-primary", points: 4100, streak: 19, badge: Trophy },
  { rank: 3, name: "James Park", title: "Elite", titleColor: "text-accent", points: 3200, streak: 14, badge: Medal },
  { rank: 4, name: "Priya Nair", title: "Scholar", titleColor: "text-chart-3", points: 1800, streak: 7, badge: Award },
  { rank: 5, name: "Sam Wilson", title: "Apprentice", titleColor: "text-muted-foreground", points: 900, streak: 3, badge: Star },
]

/* ──────────────────────── sub-components ──────────────────────── */

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: React.ElementType
  label: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all",
        active
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
          : "bg-card text-muted-foreground hover:text-foreground hover:bg-secondary"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  )
}

function QuizRunner({
  questions,
  mode,
  onComplete,
}: {
  questions: QuizQuestion[]
  mode: "compete" | "improve"
  onComplete: (correct: number, total: number, pointsEarned: number) => void
}) {
  const [currentQ, setCurrentQ] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [timeLeft, setTimeLeft] = useState(mode === "compete" ? 15 : 30)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const q = questions[currentQ]
  const pointsPerQ = mode === "compete" ? 100 : 50
  const bonusMultiplier = mode === "compete" ? (timeLeft > 10 ? 2 : timeLeft > 5 ? 1.5 : 1) : 1

  useEffect(() => {
    if (finished || showResult) return
    setTimeLeft(mode === "compete" ? 15 : 30)
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          setShowResult(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [currentQ, finished, showResult, mode])

  const handleSelect = (idx: number) => {
    if (showResult) return
    if (timerRef.current) clearInterval(timerRef.current)
    setSelected(idx)
    setShowResult(true)
    if (idx === q.correctIndex) {
      setCorrectCount((p) => p + 1)
    }
  }

  const handleNext = () => {
    if (currentQ + 1 >= questions.length) {
      const finalCorrect = selected === q.correctIndex ? correctCount : correctCount
      const earned = Math.round(finalCorrect * pointsPerQ * bonusMultiplier)
      setFinished(true)
      onComplete(finalCorrect, questions.length, earned)
    } else {
      setCurrentQ((p) => p + 1)
      setSelected(null)
      setShowResult(false)
    }
  }

  if (finished) return null

  const timerPercent = (timeLeft / (mode === "compete" ? 15 : 30)) * 100

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>Question {currentQ + 1} of {questions.length}</span>
            <span className="font-mono font-bold">{correctCount} correct</span>
          </div>
          <Progress value={((currentQ + (showResult ? 1 : 0)) / questions.length) * 100} className="h-2" />
        </div>
      </div>

      {/* Timer */}
      <div className="flex items-center gap-3 rounded-xl bg-secondary/50 px-4 py-3">
        <Timer className={cn("h-5 w-5", timeLeft <= 5 ? "text-destructive animate-pulse" : "text-primary")} />
        <div className="flex-1">
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-1000",
                timeLeft <= 5 ? "bg-destructive" : timeLeft <= 10 ? "bg-accent" : "bg-primary"
              )}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>
        <span className={cn("text-sm font-bold font-mono min-w-[2ch]", timeLeft <= 5 && "text-destructive")}>
          {timeLeft}s
        </span>
        {mode === "compete" && timeLeft > 10 && (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">2x BONUS</span>
        )}
      </div>

      {/* Question card */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-1 flex items-center gap-2">
          <span className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
            q.difficulty === "easy" ? "bg-primary/10 text-primary" :
              q.difficulty === "medium" ? "bg-accent/10 text-accent" :
                "bg-destructive/10 text-destructive"
          )}>
            {q.difficulty}
          </span>
          <span className="text-xs text-muted-foreground">{q.category}</span>
        </div>
        <h3 className="mt-3 text-lg font-bold text-foreground leading-relaxed">{q.question}</h3>
      </div>

      {/* Options */}
      <div className="grid gap-3">
        {q.options.map((opt, idx) => {
          const isCorrect = idx === q.correctIndex
          const isSelected = idx === selected
          const isWrong = showResult && isSelected && !isCorrect
          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              disabled={showResult}
              className={cn(
                "group flex items-center gap-3 rounded-xl border-2 px-5 py-4 text-left text-sm font-medium transition-all",
                showResult && isCorrect
                  ? "border-[var(--node-complete)] bg-[var(--node-complete)]/10 text-foreground"
                  : isWrong
                    ? "border-destructive bg-destructive/10 text-foreground"
                    : !showResult
                      ? "border-border bg-card text-secondary-foreground hover:border-primary/50 hover:bg-primary/5"
                      : "border-border bg-card/50 text-muted-foreground"
              )}
            >
              <span className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                showResult && isCorrect ? "bg-[var(--node-complete)]/20 text-[var(--node-complete)]" :
                  isWrong ? "bg-destructive/20 text-destructive" :
                    "bg-secondary text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
              )}>
                {showResult && isCorrect ? <CheckCircle2 className="h-4 w-4" /> :
                  isWrong ? <XCircle className="h-4 w-4" /> :
                    String.fromCharCode(65 + idx)}
              </span>
              {opt}
            </button>
          )
        })}
      </div>

      {/* Next button */}
      {showResult && (
        <div className="flex items-center justify-between animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center gap-2 text-sm">
            {selected === q.correctIndex ? (
              <span className="flex items-center gap-1.5 font-semibold text-[var(--node-complete)]">
                <CheckCircle2 className="h-4 w-4" />
                Correct! +{Math.round(pointsPerQ * bonusMultiplier)} pts
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-semibold text-destructive">
                <XCircle className="h-4 w-4" />
                {selected === null ? "Time's up!" : "Wrong answer"}
              </span>
            )}
          </div>
          <button
            onClick={handleNext}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30"
          >
            {currentQ + 1 >= questions.length ? "Finish" : "Next"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

function ResultCard({
  correct,
  total,
  pointsEarned,
  mode,
  onRetry,
  onBack,
}: {
  correct: number
  total: number
  pointsEarned: number
  mode: "compete" | "improve"
  onRetry: () => void
  onBack: () => void
}) {
  const pct = Math.round((correct / total) * 100)
  const isPerfect = correct === total
  return (
    <div className="mx-auto max-w-md animate-in zoom-in-95 fade-in duration-500">
      <div className="rounded-3xl border border-border bg-card p-8 text-center">
        <div className={cn(
          "mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full",
          isPerfect ? "bg-[var(--node-complete)]/20" : pct >= 60 ? "bg-primary/20" : "bg-destructive/20"
        )}>
          {isPerfect ? (
            <Crown className="h-10 w-10 text-[var(--node-complete)]" />
          ) : pct >= 60 ? (
            <Trophy className="h-10 w-10 text-primary" />
          ) : (
            <Target className="h-10 w-10 text-destructive" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          {isPerfect ? "Perfect Score!" : pct >= 80 ? "Great Job!" : pct >= 60 ? "Good Effort!" : "Keep Practicing!"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          You answered {correct} out of {total} correctly
        </p>

        <div className="my-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-secondary/50 p-3">
            <p className="text-2xl font-bold text-foreground">{pct}%</p>
            <p className="text-[10px] text-muted-foreground">Accuracy</p>
          </div>
          <div className="rounded-xl bg-secondary/50 p-3">
            <p className="text-2xl font-bold text-primary">+{pointsEarned}</p>
            <p className="text-[10px] text-muted-foreground">Points</p>
          </div>
          <div className="rounded-xl bg-secondary/50 p-3">
            <p className="text-2xl font-bold text-accent">{correct}/{total}</p>
            <p className="text-[10px] text-muted-foreground">Correct</p>
          </div>
        </div>

        {mode === "compete" && pointsEarned > 0 && (
          <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-3">
            <div className="flex items-center justify-center gap-2 text-sm font-semibold text-primary">
              <Zap className="h-4 w-4" />
              {pointsEarned} points added to your rank!
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onRetry}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-card py-3 text-sm font-semibold text-foreground transition-all hover:bg-secondary"
          >
            <RotateCcw className="h-4 w-4" />
            Retry
          </button>
          <button
            onClick={onBack}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/80"
          >
            Scoreboard
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ──────────────────────── main component ──────────────────────── */

export function ArenaView() {
  const [tab, setTab] = useState<ArenaTab>("compete")
  const [userPoints, setUserPoints] = useState(2450)
  const [isPlaying, setIsPlaying] = useState(false)
  const [quizResult, setQuizResult] = useState<{
    correct: number
    total: number
    pointsEarned: number
    mode: "compete" | "improve"
  } | null>(null)

  const userRankInfo = getRankInfo(userPoints)
  const nextRank = RANK_TITLES.find((r) => r.min > userPoints)
  const pointsToNext = nextRank ? nextRank.min - userPoints : 0
  const progressToNext = nextRank
    ? ((userPoints - (RANK_TITLES.find((r) => r.min <= userPoints && r !== nextRank)?.min || 0)) /
      (nextRank.min - (RANK_TITLES.find((r) => r.min <= userPoints && r !== nextRank)?.min || 0))) * 100
    : 100

  const leaderboard: PlayerRank[] = [
    ...INITIAL_LEADERBOARD.filter((p) => p.name !== "You" && !p.isYou),
    {
      rank: 0,
      name: "You",
      title: userRankInfo.title,
      titleColor: userRankInfo.color,
      points: userPoints,
      streak: 12,
      badge: userRankInfo.badge,
      isYou: true,
    },
  ]
    .sort((a, b) => b.points - a.points)
    .map((p, i) => ({ ...p, rank: i + 1 }))

  const handleQuizComplete = useCallback(
    (correct: number, total: number, pointsEarned: number) => {
      const mode = tab === "compete" ? "compete" : "improve"
      setQuizResult({ correct, total, pointsEarned, mode })
      if (pointsEarned > 0) {
        setUserPoints((p) => p + pointsEarned)
      }
    },
    [tab]
  )

  const handleRetry = () => {
    setQuizResult(null)
    setIsPlaying(true)
  }

  const handleBack = () => {
    setQuizResult(null)
    setIsPlaying(false)
    setTab("scorecard")
  }

  /* ─── quiz result screen ─── */
  if (quizResult) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Arena</h1>
          <p className="mt-1 text-muted-foreground">Quiz Complete</p>
        </div>
        <ResultCard
          correct={quizResult.correct}
          total={quizResult.total}
          pointsEarned={quizResult.pointsEarned}
          mode={quizResult.mode}
          onRetry={handleRetry}
          onBack={handleBack}
        />
      </div>
    )
  }

  /* ─── active quiz ─── */
  if (isPlaying) {
    const questions = tab === "compete" ? COMPETE_QUESTIONS : IMPROVE_QUESTIONS
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {tab === "compete" ? "Competitive Challenge" : "Improve Mode"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {tab === "compete"
              ? "Race against the clock for bonus points!"
              : "Practice at your own pace and strengthen weak areas."}
          </p>
        </div>
        <QuizRunner
          questions={questions}
          mode={tab === "compete" ? "compete" : "improve"}
          onComplete={handleQuizComplete}
        />
      </div>
    )
  }

  /* ─── main arena screen ─── */
  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Arena</h1>
        <p className="mt-1 text-muted-foreground">
          Compete, improve, and climb the ranks
        </p>
      </div>

      {/* Your rank card */}
      <div className="mb-8 rounded-2xl border border-primary/20 bg-primary/5 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className={cn(
              "flex h-16 w-16 items-center justify-center rounded-2xl",
              userRankInfo.title === "Streak Breaker" ? "bg-chart-4/20" :
                userRankInfo.title === "Pro" ? "bg-primary/20" :
                  userRankInfo.title === "Elite" ? "bg-accent/20" : "bg-chart-3/20"
            )}>
              <userRankInfo.badge className={cn("h-8 w-8", userRankInfo.color)} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Your Rank</p>
              <h2 className={cn("text-2xl font-bold", userRankInfo.color)}>{userRankInfo.title}</h2>
              <p className="text-sm text-muted-foreground">
                {userPoints.toLocaleString()} points
              </p>
            </div>
          </div>
          {nextRank && (
            <div className="sm:text-right">
              <p className="text-xs text-muted-foreground">Next rank: <span className={cn("font-semibold", nextRank.color)}>{nextRank.title}</span></p>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2 w-32 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${Math.min(progressToNext, 100)}%` }} />
                </div>
                <span className="text-xs font-bold text-primary">{pointsToNext} pts away</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2">
        <TabButton active={tab === "compete"} onClick={() => setTab("compete")} icon={Swords} label="Compete" />
        <TabButton active={tab === "improve"} onClick={() => setTab("improve")} icon={Brain} label="Improve" />
        <TabButton active={tab === "scorecard"} onClick={() => setTab("scorecard")} icon={Trophy} label="Scorecard" />
      </div>

      {/* Tab content */}
      {tab === "compete" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10">
                <Swords className="h-7 w-7 text-destructive" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-foreground">Competitive Challenge</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  Race against the clock! Answer 5 questions with a 15-second timer per question.
                  Faster answers earn bonus multipliers: 2x for answers under 5s, 1.5x for under 10s.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <Timer className="h-3.5 w-3.5" /> 15s per question
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <Zap className="h-3.5 w-3.5 text-primary" /> Up to 2x bonus
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <Star className="h-3.5 w-3.5 text-chart-4" /> 100 pts/question
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsPlaying(true)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.01]"
            >
              <Swords className="h-4 w-4" />
              Start Challenge
            </button>
          </div>

          {/* Recent opponents */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-4 font-semibold text-foreground">Top Challengers This Week</h3>
            <div className="space-y-2">
              {INITIAL_LEADERBOARD.slice(0, 3).map((p) => {
                const BadgeIcon = p.badge
                return (
                  <div key={p.name} className="flex items-center gap-3 rounded-xl bg-secondary/50 px-4 py-3">
                    <BadgeIcon className={cn("h-5 w-5", p.titleColor)} />
                    <div className="flex-1">
                      <span className="text-sm font-semibold text-foreground">{p.name}</span>
                      <span className={cn("ml-2 text-xs font-medium", p.titleColor)}>{p.title}</span>
                    </div>
                    <span className="text-sm font-bold text-foreground">{p.points.toLocaleString()} pts</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "improve" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <Brain className="h-7 w-7 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-foreground">Improve Mode</h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                  Practice at your own pace with 30 seconds per question. Focus on strengthening
                  weak areas and building foundational knowledge. Earn 50 points per correct answer.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <Timer className="h-3.5 w-3.5" /> 30s per question
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <TrendingUp className="h-3.5 w-3.5 text-primary" /> Targeted practice
                  </div>
                  <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                    <Star className="h-3.5 w-3.5 text-chart-4" /> 50 pts/question
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsPlaying(true)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.01]"
            >
              <Brain className="h-4 w-4" />
              Start Practice
            </button>
          </div>

          {/* Weak areas */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Target className="h-5 w-5 text-accent" />
              <h3 className="font-semibold text-foreground">Suggested Focus Areas</h3>
            </div>
            <div className="space-y-3">
              {[
                { topic: "React State Management", score: 65, tip: "Review useState, useReducer, and Context API" },
                { topic: "Async JavaScript", score: 58, tip: "Practice Promises, async/await, and error handling" },
                { topic: "CSS Layouts", score: 72, tip: "Strengthen Grid and Flexbox concepts" },
              ].map((area) => (
                <div key={area.topic} className="rounded-xl bg-secondary/50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">{area.topic}</span>
                    <span className={cn("text-sm font-bold", area.score < 70 ? "text-destructive" : "text-accent")}>
                      {area.score}%
                    </span>
                  </div>
                  <div className="mb-2 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn("h-full rounded-full", area.score < 70 ? "bg-destructive" : "bg-accent")}
                      style={{ width: `${area.score}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{area.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "scorecard" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Rank Tiers explanation */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-4 font-semibold text-foreground">Rank Tiers</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {RANK_TITLES.map((rank) => {
                const RankBadge = rank.badge
                const isCurrent = rank.title === userRankInfo.title
                return (
                  <div
                    key={rank.title}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-xl p-3 text-center transition-all",
                      isCurrent ? "border-2 border-primary bg-primary/5" : "border border-border bg-secondary/30"
                    )}
                  >
                    <RankBadge className={cn("h-6 w-6", rank.color)} />
                    <span className={cn("text-xs font-bold", rank.color)}>{rank.title}</span>
                    <span className="text-[10px] text-muted-foreground">{rank.min.toLocaleString()}+ pts</span>
                    {isCurrent && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] font-bold text-primary-foreground">YOU</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-chart-4" />
              <h3 className="font-semibold text-foreground">Global Leaderboard</h3>
            </div>
            <div className="space-y-2">
              {leaderboard.map((entry) => {
                const BadgeIcon = entry.badge
                return (
                  <div
                    key={entry.name}
                    className={cn(
                      "flex items-center gap-4 rounded-xl px-4 py-3.5 transition-colors",
                      entry.isYou
                        ? "border-2 border-primary/30 bg-primary/5"
                        : "bg-secondary/50"
                    )}
                  >
                    {/* Rank */}
                    <span
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold",
                        entry.rank === 1 && "bg-chart-4/20 text-chart-4",
                        entry.rank === 2 && "bg-primary/20 text-primary",
                        entry.rank === 3 && "bg-accent/20 text-accent",
                        entry.rank > 3 && "bg-secondary text-muted-foreground"
                      )}
                    >
                      {entry.rank === 1 ? <Crown className="h-4 w-4" /> : `#${entry.rank}`}
                    </span>

                    {/* Badge + Name */}
                    <div className="flex flex-1 items-center gap-3">
                      <BadgeIcon className={cn("h-5 w-5 shrink-0", entry.titleColor)} />
                      <div>
                        <span className={cn(
                          "text-sm font-semibold",
                          entry.isYou ? "text-primary" : "text-foreground"
                        )}>
                          {entry.name}
                        </span>
                        <span className={cn("ml-2 text-xs font-medium", entry.titleColor)}>
                          {entry.title}
                        </span>
                      </div>
                    </div>

                    {/* Streak */}
                    <div className="hidden items-center gap-1 sm:flex">
                      <Flame className="h-3.5 w-3.5 text-accent" />
                      <span className="text-xs font-medium text-muted-foreground">{entry.streak}d</span>
                    </div>

                    {/* Points */}
                    <div className="text-right">
                      <span className="text-sm font-bold text-foreground">
                        {entry.points.toLocaleString()}
                      </span>
                      <span className="ml-1 text-xs text-muted-foreground">pts</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
