"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Smile, Frown, Zap, Leaf, Sun, Moon } from "lucide-react"
import MusicSuggestions from "@/components/music-suggestions"
import JournalEntry from "@/components/journal-entry"
import MoodAnalytics from "@/components/mood-analytics"
import { ThemeToggle } from "@/components/theme-toggle"
import AuthForm from "@/components/auth-form"
import { PWAInstaller } from "@/components/pwa-installer"

const moods = [
  {
    id: "happy",
    name: "Happy",
    icon: Smile,
    color: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
    description: "Feeling joyful and content",
  },
  {
    id: "sad",
    name: "Sad",
    icon: Frown,
    color: "bg-blue-100 text-blue-800 hover:bg-blue-200",
    description: "Feeling down or melancholy",
  },
  {
    id: "relaxed",
    name: "Relaxed",
    icon: Leaf,
    color: "bg-green-100 text-green-800 hover:bg-green-200",
    description: "Feeling calm and peaceful",
  },
  {
    id: "energetic",
    name: "Energetic",
    icon: Zap,
    color: "bg-orange-100 text-orange-800 hover:bg-orange-200",
    description: "Feeling vibrant and active",
  },
  {
    id: "focused",
    name: "Focused",
    icon: Sun,
    color: "bg-amber-100 text-amber-800 hover:bg-amber-200",
    description: "Feeling concentrated and clear",
  },
  {
    id: "tired",
    name: "Tired",
    icon: Moon,
    color: "bg-indigo-100 text-indigo-800 hover:bg-indigo-200",
    description: "Feeling sleepy or drained",
  },
]

const languages = [
  { id: "english", name: "English", flag: "🇺🇸" },
  { id: "hindi", name: "Hindi", flag: "🇮🇳" },
  { id: "marathi", name: "Marathi", flag: "🇮🇳" },
]

export default function MoodTracker() {
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string; id: string } | null>(null)
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null)
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [showMusicSuggestions, setShowMusicSuggestions] = useState(false)
  const [showJournalEntry, setShowJournalEntry] = useState(false)
  const [showMoodAnalytics, setShowMoodAnalytics] = useState(false)
  const [moodEntries, setMoodEntries] = useState<any[]>([])
  const [currentDate] = useState(
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  )

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser))
    }
  }, [])

  useEffect(() => {
    if (currentUser) {
      const userKey = `moodEntries_${currentUser.id}`
      const entries = JSON.parse(localStorage.getItem(userKey) || "[]")
      setMoodEntries(entries)
    }
  }, [currentUser, selectedMood])

  const getQuickStats = () => {
    if (moodEntries.length === 0) {
      return {
        daysTracked: 0,
        mostCommonMood: "None",
        journalEntries: 0,
      }
    }

    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    const thisMonthEntries = moodEntries.filter((entry) => {
      const entryDate = new Date(entry.date)
      return entryDate.getMonth() === thisMonth && entryDate.getFullYear() === thisYear
    })
    const uniqueDaysThisMonth = new Set(thisMonthEntries.map((entry) => new Date(entry.date).toDateString())).size

    const moodCounts = moodEntries.reduce(
      (acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const mostCommonMoodId = Object.entries(moodCounts).reduce((a, b) => (a[1] > b[1] ? a : b))[0]
    const mostCommonMoodName = moods.find((mood) => mood.id === mostCommonMoodId)?.name || "Unknown"

    const userJournalKey = `journalEntries_${currentUser?.id}`
    const journalEntries = JSON.parse(localStorage.getItem(userJournalKey) || "[]")

    return {
      daysTracked: uniqueDaysThisMonth,
      mostCommonMood: mostCommonMoodName,
      journalEntries: journalEntries.length,
    }
  }

  const quickStats = getQuickStats()

  const getAvailableMoods = () => {
    if (selectedLanguage === "hindi" || selectedLanguage === "marathi") {
      return moods.filter((mood) => ["happy", "sad", "energetic"].includes(mood.id))
    }
    return moods
  }

  const availableMoods = getAvailableMoods()

  const handleMoodSelect = (moodId: string) => {
    setSelectedMood(moodId)
    if (currentUser) {
      const moodEntry = {
        mood: moodId,
        date: new Date().toISOString(),
        timestamp: Date.now(),
      }

      const userKey = `moodEntries_${currentUser.id}`
      const existingEntries = JSON.parse(localStorage.getItem(userKey) || "[]")
      existingEntries.push(moodEntry)
      localStorage.setItem(userKey, JSON.stringify(existingEntries))
    }
  }

  const handleLogin = (userData: { email: string; name: string }) => {
    const userWithId = { ...userData, id: Date.now().toString() }
    setCurrentUser(userWithId)
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    setCurrentUser(null)
    setSelectedLanguage(null)
    setSelectedMood(null)
    setMoodEntries([])
  }

  const selectedMoodData = moods.find((mood) => mood.id === selectedMood)

  if (!currentUser) {
    return <AuthForm onLogin={handleLogin} />
  }

  if (!selectedLanguage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-3 sm:p-4 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-30">
          <div className="absolute top-20 left-10 text-6xl text-blue-400 transform rotate-12">♪</div>
          <div className="absolute top-40 right-20 text-4xl text-purple-400 transform -rotate-12">♫</div>
          <div className="absolute bottom-40 left-20 text-5xl text-green-400 transform rotate-45">♬</div>
          <div className="absolute bottom-20 right-10 text-3xl text-orange-400 transform -rotate-45">♩</div>
          <div className="absolute top-60 left-1/2 text-4xl text-pink-400 transform rotate-12">♭</div>
          <div className="absolute bottom-60 right-1/3 text-5xl text-indigo-400 transform -rotate-12">♯</div>
          <div className="absolute top-32 right-1/3 text-3xl text-yellow-400 transform rotate-45">𝄞</div>
          <div className="absolute bottom-32 left-1/3 text-4xl text-red-400 transform -rotate-45">𝄢</div>
          <div className="absolute top-80 right-40 text-3xl text-cyan-400 transform rotate-12">♮</div>
          <div className="absolute bottom-80 left-40 text-4xl text-teal-400 transform -rotate-12">𝄡</div>
        </div>

        <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50 flex gap-2">
          <Button variant="outline" size="sm" onClick={handleLogout} className="bg-background/80 backdrop-blur-sm">
            Logout
          </Button>
          <ThemeToggle />
        </div>

        <div className="max-w-2xl mx-auto space-y-6 sm:space-y-8">
          <div className="text-center space-y-3 sm:space-y-4 pt-12 sm:pt-16">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground text-balance">
              Welcome back, {currentUser.name}!
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground text-pretty px-4 sm:px-0">
              Choose your preferred language to get started
            </p>
          </div>

          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm mx-3 sm:mx-0">
            <CardHeader className="text-center">
              <CardTitle className="text-xl sm:text-2xl text-gray-800 dark:text-white">Select Language</CardTitle>
              <CardDescription className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                Choose your preferred language for the app
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:gap-4">
                {languages.map((language) => (
                  <Button
                    key={language.id}
                    variant="outline"
                    className="h-14 sm:h-16 text-base sm:text-lg justify-start gap-3 sm:gap-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 border-gray-200 dark:border-gray-700 bg-transparent"
                    onClick={() => setSelectedLanguage(language.id)}
                  >
                    <span className="text-xl sm:text-2xl">{language.flag}</span>
                    <span className="text-gray-800 dark:text-white">{language.name}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-3 sm:p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-30">
        <div className="absolute top-20 left-10 text-6xl text-blue-400 transform rotate-12">♪</div>
        <div className="absolute top-40 right-20 text-4xl text-purple-400 transform -rotate-12">♫</div>
        <div className="absolute bottom-40 left-20 text-5xl text-green-400 transform rotate-45">♬</div>
        <div className="absolute bottom-20 right-10 text-3xl text-orange-400 transform -rotate-45">♩</div>
        <div className="absolute top-60 left-1/2 text-4xl text-pink-400 transform rotate-12">♭</div>
        <div className="absolute bottom-60 right-1/3 text-5xl text-indigo-400 transform -rotate-12">♯</div>
        <div className="absolute top-32 right-1/3 text-3xl text-yellow-400 transform rotate-45">𝄞</div>
        <div className="absolute bottom-32 left-1/3 text-4xl text-red-400 transform -rotate-45">𝄢</div>
        <div className="absolute top-80 right-40 text-3xl text-cyan-400 transform rotate-12">♮</div>
        <div className="absolute bottom-80 left-40 text-4xl text-teal-400 transform -rotate-12">𝄡</div>
      </div>

      <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50 flex gap-2">
        <Button variant="outline" size="sm" onClick={handleLogout} className="bg-background/80 backdrop-blur-sm">
          Logout
        </Button>
        <ThemeToggle />
      </div>

      <PWAInstaller />

      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
        <div className="text-center space-y-3 sm:space-y-4 pt-6 sm:pt-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground text-balance px-4 sm:px-0">
            How are you feeling today?
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground text-pretty">{currentDate}</p>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto text-pretty px-4 sm:px-0">
            Take a moment to check in with yourself. Select the mood that best represents how you're feeling right now.
          </p>
        </div>

        <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm mx-3 sm:mx-0">
          <CardHeader className="text-center">
            <CardTitle className="text-xl sm:text-2xl text-gray-800 dark:text-white">Choose Your Mood</CardTitle>
            <CardDescription className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
              Click on the mood that resonates with you most
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-3 sm:mb-4">
              <Button
                variant="ghost"
                className="text-sm sm:text-base text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                onClick={() => setSelectedLanguage(null)}
              >
                ← Go back to language selection
              </Button>
            </div>
            <div
              className={`grid gap-3 sm:gap-4 ${availableMoods.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}
            >
              {availableMoods.map((mood) => {
                const IconComponent = mood.icon
                const isSelected = selectedMood === mood.id

                return (
                  <Button
                    key={mood.id}
                    variant="ghost"
                    className={`h-auto p-4 sm:p-6 flex flex-col items-center gap-2 sm:gap-3 transition-all duration-200 touch-manipulation ${
                      isSelected ? "ring-2 ring-blue-400 dark:ring-blue-500 scale-105 shadow-lg" : "hover:scale-102"
                    } ${mood.color} dark:bg-opacity-20 dark:hover:bg-opacity-30`}
                    onClick={() => handleMoodSelect(mood.id)}
                  >
                    <IconComponent className="w-6 h-6 sm:w-8 sm:h-8" />
                    <span className="font-medium text-xs sm:text-sm">{mood.name}</span>
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {selectedMoodData && (
          <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm mx-3 sm:mx-0">
            <CardContent className="pt-4 sm:pt-6">
              <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                <div className={`p-2 sm:p-3 rounded-full ${selectedMoodData.color} dark:bg-opacity-20`}>
                  <selectedMoodData.icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white">
                    You're feeling {selectedMoodData.name.toLowerCase()}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
                    {selectedMoodData.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Button
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white text-sm sm:text-base py-2.5 sm:py-2"
                  onClick={() => setShowMusicSuggestions(true)}
                >
                  Get Music Suggestions
                </Button>
                <Button
                  variant="outline"
                  className="w-full sm:w-auto border-purple-200 dark:border-purple-700 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 bg-transparent text-sm sm:text-base py-2.5 sm:py-2"
                  onClick={() => setShowJournalEntry(true)}
                >
                  Write in Journal
                </Button>
                <Button
                  variant="outline"
                  className="w-full sm:w-auto border-green-200 dark:border-green-700 text-green-700 dark:text-green-300 hover:bg-green-50 dark:hover:bg-green-900/20 bg-transparent text-sm sm:text-base py-2.5 sm:py-2"
                  onClick={() => setShowMoodAnalytics(true)}
                >
                  View Mood History
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {showMusicSuggestions && selectedMood && (
          <MusicSuggestions
            selectedMood={selectedMood}
            selectedLanguage={selectedLanguage}
            onClose={() => setShowMusicSuggestions(false)}
          />
        )}

        {showJournalEntry && selectedMood && (
          <JournalEntry selectedMood={selectedMood} onClose={() => setShowJournalEntry(false)} />
        )}

        {showMoodAnalytics && <MoodAnalytics onClose={() => setShowMoodAnalytics(false)} />}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mx-3 sm:mx-0">
          <Card className="border-0 shadow-md bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
            <CardContent className="pt-4 sm:pt-6 text-center">
              <div className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                {quickStats.daysTracked}
              </div>
              <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Days tracked this month</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
            <CardContent className="pt-4 sm:pt-6 text-center">
              <div className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                {quickStats.mostCommonMood}
              </div>
              <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Most common mood</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
            <CardContent className="pt-4 sm:pt-6 text-center">
              <div className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                {quickStats.journalEntries}
              </div>
              <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Journal entries</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
