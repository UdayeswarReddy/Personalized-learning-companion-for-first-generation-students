"use client"

import {
  Flame,
  Coins,
  Target,
  Clock,
  TrendingUp,
  ChevronRight,
  MapPin,
  Calendar,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { sampleProgress, sampleRoadmapNodes, sampleSchedule, categoryDotColors } from "@/lib/store"
import type { OnboardingAnswers } from "@/components/onboarding-chat"

function QuickStatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: React.ElementType
  label: string
  value: string
  accent: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:border-primary/30">
      <div className={cn("absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10", accent)} />
      <div className="relative flex items-center gap-3">
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", accent)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
      </div>
    </div>
  )
}

export function DashboardView({ onNavigate, userProfile }: { onNavigate: (view: string) => void; userProfile?: OnboardingAnswers | null }) {
  const progress = sampleProgress
  const nodes = sampleRoadmapNodes
  const schedule = sampleSchedule
  const completionPercent = Math.round((progress.completedNodes / progress.totalNodes) * 100)
  const inProgressNodes = nodes.filter((n) => n.status === "in-progress")
  const todaySchedule = schedule.filter((b) => b.day === "Monday").slice(0, 3)

  return (
    <div className="mx-auto max-w-5xl">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Welcome back, Learner
        </h1>
        <p className="mt-1 text-muted-foreground">
          {userProfile
            ? `Studying ${userProfile.field} \u00B7 ${userProfile.hours} \u00B7 Goal: ${userProfile.goal}`
            : "Here\u2019s your learning snapshot for today."}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <QuickStatCard
          icon={Flame}
          label="Day Streak"
          value={`${progress.streak}`}
          accent="bg-accent/20 text-accent"
        />
        <QuickStatCard
          icon={Coins}
          label="EduCoins"
          value={progress.coins.toLocaleString()}
          accent="bg-chart-4/20 text-chart-4"
        />
        <QuickStatCard
          icon={Target}
          label="Completed"
          value={`${completionPercent}%`}
          accent="bg-primary/20 text-primary"
        />
        <QuickStatCard
          icon={Clock}
          label="Weekly Hours"
          value={`${progress.weeklyHours}h`}
          accent="bg-chart-3/20 text-chart-3"
        />
      </div>

      {/* Two column layout */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Current Focus */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Current Focus</h2>
            </div>
            <button
              onClick={() => onNavigate("roadmap")}
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View Roadmap
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          {inProgressNodes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No topics in progress.</p>
          ) : (
            <div className="space-y-3">
              {inProgressNodes.map((node) => (
                <div
                  key={node.id}
                  className="flex items-center gap-3 rounded-xl bg-secondary/50 p-4"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--node-active)] bg-[var(--node-active)]/10">
                    <Zap className="h-4 w-4 text-[var(--node-active)]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{node.title}</p>
                    <p className="text-xs text-muted-foreground">{node.category} - {node.duration}</p>
                  </div>
                  <span className="rounded-full bg-[var(--node-active)]/10 px-2.5 py-0.5 text-[10px] font-bold text-[var(--node-active)]">
                    IN PROGRESS
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Mini roadmap progress */}
          <div className="mt-4 pt-4 border-t border-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">Roadmap Progress</span>
              <span className="text-xs font-bold text-primary">{completionPercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-700"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-accent" />
              <h2 className="font-semibold text-foreground">{"Today's"} Schedule</h2>
            </div>
            <button
              onClick={() => onNavigate("schedule")}
              className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              Full Schedule
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          {todaySchedule.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sessions today.</p>
          ) : (
            <div className="space-y-3">
              {todaySchedule.map((block) => (
                <div
                  key={block.id}
                  className="flex items-center gap-4 rounded-xl bg-secondary/50 p-4"
                >
                  <div className="flex w-16 shrink-0 flex-col items-center rounded-lg bg-background py-2">
                    <span className="text-xs font-bold text-foreground">{block.startTime}</span>
                    <span className="text-[9px] text-muted-foreground">to</span>
                    <span className="text-xs font-bold text-foreground">{block.endTime}</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{block.title}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className={cn("h-2 w-2 rounded-full", categoryDotColors[block.category] || "bg-muted")} />
                      <span className="text-xs text-muted-foreground">{block.category}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Scores Row */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-foreground">Recent Quiz Scores</h2>
          </div>
          <button
            onClick={() => onNavigate("progress")}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            All Progress
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {progress.quizScores.map((quiz) => (
            <div key={quiz.topic} className="rounded-xl bg-secondary/50 p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{quiz.score}%</p>
              <p className="mt-1 text-xs text-muted-foreground">{quiz.topic}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
