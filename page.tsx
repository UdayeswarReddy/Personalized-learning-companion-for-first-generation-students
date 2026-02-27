"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { DashboardView } from "@/components/dashboard-view"
import { RoadmapView } from "@/components/roadmap-view"
import { ScheduleView } from "@/components/schedule-view"
import { ProgressView } from "@/components/progress-view"
import { ArenaView } from "@/components/arena-view"
import { OnboardingChat, type OnboardingAnswers } from "@/components/onboarding-chat"

export default function Home() {
  const [activeView, setActiveView] = useState("dashboard")
  const [onboarded, setOnboarded] = useState(false)
  const [userProfile, setUserProfile] = useState<OnboardingAnswers | null>(null)

  const handleOnboardingComplete = (answers: OnboardingAnswers) => {
    setUserProfile(answers)
    setOnboarded(true)
  }

  if (!onboarded) {
    return <OnboardingChat onComplete={handleOnboardingComplete} />
  }

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView onNavigate={setActiveView} userProfile={userProfile} />
      case "roadmap":
        return <RoadmapView />
      case "schedule":
        return <ScheduleView />
      case "progress":
        return <ProgressView />
      case "arena":
        return <ArenaView />
      default:
        return <DashboardView onNavigate={setActiveView} userProfile={userProfile} />
    }
  }

  return (
    <div className="flex min-h-screen animate-in fade-in duration-700">
      <AppSidebar activeView={activeView} onNavigate={setActiveView} />
      <main className="flex-1 pl-[72px] lg:pl-[240px]">
        <div className="p-6 lg:p-10">
          {renderView()}
        </div>
      </main>
    </div>
  )
}
