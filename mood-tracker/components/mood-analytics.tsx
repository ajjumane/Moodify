"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, Calendar, BarChart3, PieChartIcon, Smile, Heart } from "lucide-react"

interface MoodEntry {
  mood: string
  date: string
  timestamp: number
}

interface MoodAnalyticsProps {
  onClose: () => void
}

const moodColors: Record<string, string> = {
  happy: "#FCD34D",
  sad: "#60A5FA",
  relaxed: "#34D399",
  stressed: "#9CA3AF",
  energetic: "#FB923C",
  grateful: "#F472B6",
  focused: "#FBBF24",
  tired: "#818CF8",
}

const moodLabels: Record<string, string> = {
  happy: "Happy",
  sad: "Sad",
  relaxed: "Relaxed",
  stressed: "Stressed",
  energetic: "Energetic",
  grateful: "Grateful",
  focused: "Focused",
  tired: "Tired",
}

export default function MoodAnalytics({ onClose }: MoodAnalyticsProps) {
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([])
  const [timeRange, setTimeRange] = useState<"week" | "month" | "all">("week")

  const getUserMoodKey = () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    return `moodEntries_${currentUser.id || "default"}`
  }

  useEffect(() => {
    const userMoodKey = getUserMoodKey()
    const entries = JSON.parse(localStorage.getItem(userMoodKey) || "[]")
    setMoodEntries(entries)
  }, [])

  // Filter entries based on time range
  const getFilteredEntries = () => {
    const now = Date.now()
    const oneWeek = 7 * 24 * 60 * 60 * 1000
    const oneMonth = 30 * 24 * 60 * 60 * 1000

    switch (timeRange) {
      case "week":
        return moodEntries.filter((entry) => now - entry.timestamp <= oneWeek)
      case "month":
        return moodEntries.filter((entry) => now - entry.timestamp <= oneMonth)
      default:
        return moodEntries
    }
  }

  const filteredEntries = getFilteredEntries()

  // Prepare data for line chart (mood over time)
  const getTimelineData = () => {
    const grouped = filteredEntries.reduce(
      (acc, entry) => {
        const date = new Date(entry.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        if (!acc[date]) {
          acc[date] = { date, moods: [] }
        }
        acc[date].moods.push(entry.mood)
        return acc
      },
      {} as Record<string, { date: string; moods: string[] }>,
    )

    return Object.values(grouped)
      .map((day) => {
        // Calculate mood score (happy=5, energetic=4, grateful=4, focused=3, relaxed=3, tired=2, stressed=1, sad=1)
        const moodScores: Record<string, number> = {
          happy: 5,
          energetic: 4,
          grateful: 4,
          focused: 3,
          relaxed: 3,
          tired: 2,
          stressed: 1,
          sad: 1,
        }
        const avgScore = day.moods.reduce((sum, mood) => sum + (moodScores[mood] || 3), 0) / day.moods.length
        return { date: day.date, score: Math.round(avgScore * 10) / 10, count: day.moods.length }
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  }

  // Prepare data for mood distribution (pie chart)
  const getMoodDistribution = () => {
    const moodCounts = filteredEntries.reduce(
      (acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(moodCounts).map(([mood, count]) => ({
      name: moodLabels[mood] || mood,
      value: count,
      color: moodColors[mood] || "#9CA3AF",
    }))
  }

  // Get mood frequency for bar chart
  const getMoodFrequency = () => {
    const moodCounts = filteredEntries.reduce(
      (acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return Object.entries(moodCounts)
      .map(([mood, count]) => ({
        mood: moodLabels[mood] || mood,
        count,
        color: moodColors[mood] || "#9CA3AF",
      }))
      .sort((a, b) => b.count - a.count)
  }

  // Calculate insights
  const getInsights = () => {
    if (filteredEntries.length === 0) return null

    const moodCounts = filteredEntries.reduce(
      (acc, entry) => {
        acc[entry.mood] = (acc[entry.mood] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const mostCommonMood = Object.entries(moodCounts).reduce((a, b) => (a[1] > b[1] ? a : b))[0]
    const totalEntries = filteredEntries.length
    const uniqueDays = new Set(filteredEntries.map((entry) => new Date(entry.date).toDateString())).size

    const positiveModds = ["happy", "grateful", "energetic", "focused", "relaxed"]
    const positiveCount = filteredEntries.filter((entry) => positiveModds.includes(entry.mood)).length
    const positivityRate = Math.round((positiveCount / totalEntries) * 100)

    return {
      mostCommonMood: moodLabels[mostCommonMood] || mostCommonMood,
      totalEntries,
      uniqueDays,
      positivityRate,
      averagePerDay: Math.round((totalEntries / uniqueDays) * 10) / 10,
    }
  }

  const timelineData = getTimelineData()
  const moodDistribution = getMoodDistribution()
  const moodFrequency = getMoodFrequency()
  const insights = getInsights()

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              Mood Analytics
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Insights into your emotional patterns and trends
            </CardDescription>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl sm:text-2xl">
            ×
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 sm:space-y-6">
        {/* Time Range Selector */}
        <div className="flex flex-col sm:flex-row gap-2">
          {(["week", "month", "all"] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "default" : "outline"}
              size="sm"
              onClick={() => setTimeRange(range)}
              className={`w-full sm:w-auto text-xs sm:text-sm ${timeRange === range ? "bg-green-600 hover:bg-green-700" : ""}`}
            >
              {range === "week" ? "Last 7 Days" : range === "month" ? "Last 30 Days" : "All Time"}
            </Button>
          ))}
        </div>

        {filteredEntries.length === 0 ? (
          <div className="text-center py-8 sm:py-12 text-gray-500">
            <BarChart3 className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-base sm:text-lg font-medium mb-2">No mood data yet</h3>
            <p className="text-sm sm:text-base">Start tracking your moods to see analytics and insights here.</p>
          </div>
        ) : (
          <>
            {/* Key Insights */}
            {insights && (
              /* Made insights grid responsive - 1 column on mobile, 2 on small screens, 4 on large */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-3 sm:pt-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-blue-600 mb-1">{insights.totalEntries}</div>
                    <div className="text-xs sm:text-sm text-blue-700">Total Entries</div>
                  </CardContent>
                </Card>
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-3 sm:pt-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-green-600 mb-1">{insights.positivityRate}%</div>
                    <div className="text-xs sm:text-sm text-green-700">Positive Moods</div>
                  </CardContent>
                </Card>
                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="pt-3 sm:pt-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-purple-600 mb-1">{insights.uniqueDays}</div>
                    <div className="text-xs sm:text-sm text-purple-700">Days Tracked</div>
                  </CardContent>
                </Card>
                <Card className="bg-orange-50 border-orange-200">
                  <CardContent className="pt-3 sm:pt-4 text-center">
                    <div className="text-xl sm:text-2xl font-bold text-orange-600 mb-1">{insights.averagePerDay}</div>
                    <div className="text-xs sm:text-sm text-orange-700">Avg per Day</div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Mood Timeline */}
            {timelineData.length > 0 && (
              <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                    <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    Mood Timeline
                  </CardTitle>
                  <CardDescription className="text-sm">
                    Your emotional journey over time (1=low, 5=high)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={150}>
                    <LineChart data={timelineData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                      <XAxis dataKey="date" stroke="#6b7280" fontSize={10} />
                      <YAxis domain={[1, 5]} stroke="#6b7280" fontSize={10} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        dot={{ fill: "#3b82f6", strokeWidth: 2, r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Mood Distribution */}
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                    <PieChartIcon className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                    Mood Distribution
                  </CardTitle>
                  <CardDescription className="text-sm">How your moods are distributed</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie
                        data={moodDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={30}
                        outerRadius={60}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {moodDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap gap-1 sm:gap-2 mt-3 sm:mt-4">
                    {moodDistribution.map((entry, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs"
                        style={{ backgroundColor: entry.color + "20", color: entry.color }}
                      >
                        {entry.name}: {entry.value}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Mood Frequency */}
              <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                    <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                    Mood Frequency
                  </CardTitle>
                  <CardDescription className="text-sm">Most and least common moods</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={150}>
                    <BarChart data={moodFrequency} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                      <XAxis type="number" stroke="#6b7280" fontSize={10} />
                      <YAxis dataKey="mood" type="category" stroke="#6b7280" fontSize={10} width={50} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Insights Summary */}
            {insights && (
              <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                    <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600" />
                    Your Mood Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm">
                    <p className="flex items-start sm:items-center gap-2">
                      <Smile className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-600 mt-0.5 sm:mt-0 flex-shrink-0" />
                      <span>
                        Your most common mood is <strong>{insights.mostCommonMood}</strong>
                      </span>
                    </p>
                    <p className="flex items-start sm:items-center gap-2">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 mt-0.5 sm:mt-0 flex-shrink-0" />
                      <span>
                        You've been tracking for <strong>{insights.uniqueDays} days</strong> with an average of{" "}
                        <strong>{insights.averagePerDay} entries per day</strong>
                      </span>
                    </p>
                    <p className="flex items-start sm:items-center gap-2">
                      <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 mt-0.5 sm:mt-0 flex-shrink-0" />
                      <span>
                        <strong>{insights.positivityRate}%</strong> of your recorded moods have been positive
                      </span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
