"use client"

import { useState } from "react"
import {
  Flame,
  Coins,
  Trophy,
  TrendingUp,
  Clock,
  Award,
  Target,
  ChevronRight,
  Star,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { sampleProgress, sampleRoadmapNodes } from "@/lib/store"
import { Progress } from "@/components/ui/progress"

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  suffix?: string
  color: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl",
            color
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold text-foreground">
            {value}
            {suffix && (
              <span className="text-sm font-normal text-muted-foreground">
                {suffix}
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

function BadgeCard({ name, index }: { name: string; index: number }) {
  const colors = [
    "from-primary/20 to-primary/5 border-primary/30",
    "from-accent/20 to-accent/5 border-accent/30",
    "from-chart-3/20 to-chart-3/5 border-chart-3/30",
    "from-chart-4/20 to-chart-4/5 border-chart-4/30",
  ]
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl border bg-gradient-to-b p-4",
        colors[index % colors.length]
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-background/50">
        <Award className="h-6 w-6 text-foreground" />
      </div>
      <span className="text-center text-xs font-semibold text-foreground">
        {name}
      </span>
    </div>
  )
}

export function ProgressView() {
  const [progress] = useState(sampleProgress)
  const [nodes] = useState(sampleRoadmapNodes)
  const completionPercent = Math.round(
    (progress.completedNodes / progress.totalNodes) * 100
  )

  const leaderboard = [
    { rank: 1, name: "Alex Chen", title: "Streak Breaker", coins: 5200, multiplier: "2.0x" },
    { rank: 2, name: "Maria Silva", title: "Pro", coins: 4100, multiplier: "1.5x" },
    { rank: 3, name: "You", title: "Elite", coins: progress.coins, multiplier: "1.2x" },
    { rank: 4, name: "James Park", title: "Scholar", coins: 2100, multiplier: "1.0x" },
    { rank: 5, name: "Priya Nair", title: "Scholar", coins: 1800, multiplier: "1.0x" },
  ]

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Track Progress
        </h1>
        <p className="mt-1 text-muted-foreground">
          Your learning journey at a glance
        </p>
      </div>

      {/* Stats grid */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={Flame}
          label="Day Streak"
          value={progress.streak}
          suffix=" days"
          color="bg-accent/20 text-accent"
        />
        <StatCard
          icon={Coins}
          label="EduCoins"
          value={progress.coins.toLocaleString()}
          color="bg-chart-4/20 text-chart-4"
        />
        <StatCard
          icon={Target}
          label="Completion"
          value={`${progress.completedNodes}/${progress.totalNodes}`}
          color="bg-primary/20 text-primary"
        />
        <StatCard
          icon={Clock}
          label="This Week"
          value={progress.weeklyHours}
          suffix=" hrs"
          color="bg-chart-3/20 text-chart-3"
        />
      </div>

      {/* Overall progress */}
      <div className="mb-8 rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Overall Roadmap Progress</h2>
          <span className="text-sm font-bold text-primary">{completionPercent}%</span>
        </div>
        <Progress value={completionPercent} className="h-3" />

        {/* Node statuses */}
        <div className="mt-6 space-y-3">
          {nodes.map((node) => (
            <div
              key={node.id}
              className="flex items-center justify-between rounded-xl bg-secondary/50 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "h-2.5 w-2.5 rounded-full",
                    node.status === "completed" && "bg-[var(--node-complete)]",
                    node.status === "in-progress" && "bg-[var(--node-active)]",
                    node.status === "locked" && "bg-muted-foreground/30"
                  )}
                />
                <span
                  className={cn(
                    "text-sm font-medium",
                    node.status === "locked"
                      ? "text-muted-foreground"
                      : "text-foreground"
                  )}
                >
                  {node.title}
                </span>
              </div>
              <span
                className={cn(
                  "text-xs font-medium capitalize",
                  node.status === "completed" && "text-[var(--node-complete)]",
                  node.status === "in-progress" && "text-[var(--node-active)]",
                  node.status === "locked" && "text-muted-foreground"
                )}
              >
                {node.status.replace("-", " ")}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Two columns: Quiz Scores + Badges */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        {/* Quiz Scores */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-foreground">Quiz Scores</h2>
          </div>
          <div className="space-y-4">
            {progress.quizScores.map((quiz) => {
              const isWeak = quiz.score < 70
              return (
                <div key={quiz.topic}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">
                      {quiz.topic}
                    </span>
                    <span
                      className={cn(
                        "text-sm font-bold",
                        isWeak ? "text-destructive" : "text-primary"
                      )}
                    >
                      {quiz.score}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isWeak ? "bg-destructive" : "bg-primary"
                      )}
                      style={{ width: `${quiz.score}%` }}
                    />
                  </div>
                  {isWeak && (
                    <p className="mt-1 text-xs text-destructive">
                      Below threshold - remedial path activated
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Badges */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-accent" />
            <h2 className="font-semibold text-foreground">Badges Earned</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {progress.badges.map((badge, i) => (
              <BadgeCard key={badge} name={badge} index={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-chart-4" />
          <h2 className="font-semibold text-foreground">Arena Leaderboard</h2>
        </div>
        <div className="space-y-2">
          {leaderboard.map((entry) => (
            <div
              key={entry.rank}
              className={cn(
                "flex items-center gap-4 rounded-xl px-4 py-3 transition-colors",
                entry.name === "You"
                  ? "border border-primary/30 bg-primary/5"
                  : "bg-secondary/50"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
                  entry.rank === 1 && "bg-chart-4/20 text-chart-4",
                  entry.rank === 2 && "bg-muted text-muted-foreground",
                  entry.rank === 3 && "bg-accent/20 text-accent",
                  entry.rank > 3 && "bg-secondary text-muted-foreground"
                )}
              >
                #{entry.rank}
              </span>
              <div className="flex-1">
                <span
                  className={cn(
                    "text-sm font-semibold",
                    entry.name === "You" ? "text-primary" : "text-foreground"
                  )}
                >
                  {entry.name}
                </span>
                <span className="ml-2 text-xs text-muted-foreground">
                  {entry.title}
                </span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-foreground">
                  {entry.coins.toLocaleString()}
                </span>
                <span className="ml-1 text-xs text-muted-foreground">coins</span>
              </div>
              <span className="text-xs font-medium text-primary">
                {entry.multiplier}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
