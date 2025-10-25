"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Save, Calendar, Heart, Trash2 } from "lucide-react"

interface JournalEntry {
  id: string
  mood: string
  content: string
  date: string
  timestamp: number
}

interface JournalEntryProps {
  selectedMood: string
  onClose: () => void
}

const journalPrompts: Record<string, string[]> = {
  happy: [
    "What made you smile today?",
    "Describe a moment that brought you joy.",
    "What are you most grateful for right now?",
  ],
  sad: [
    "What's weighing on your heart today?",
    "How can you be kind to yourself right now?",
    "What would you tell a friend feeling this way?",
  ],
  relaxed: [
    "What helped you feel calm today?",
    "Describe the peaceful moments in your day.",
    "What are you letting go of?",
  ],
  stressed: [
    "What's causing you stress right now?",
    "What's one small step you can take to feel better?",
    "What would help you feel more in control?",
  ],
  energetic: [
    "How do you want to use this energy?",
    "What exciting things are you looking forward to?",
    "What goals feel achievable right now?",
  ],
  grateful: [
    "What are three things you're thankful for?",
    "Who has made a positive impact on your life recently?",
    "What simple pleasures brought you joy today?",
  ],
  focused: [
    "What are you working towards right now?",
    "What's helping you stay concentrated?",
    "What progress have you made today?",
  ],
  tired: [
    "What do you need to rest and recharge?",
    "What's been draining your energy?",
    "How can you be gentler with yourself?",
  ],
}

export default function JournalEntry({ selectedMood, onClose }: JournalEntryProps) {
  const [content, setContent] = useState("")
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [selectedPrompt, setSelectedPrompt] = useState<string>("")
  const [isSaving, setIsSaving] = useState(false)

  const getUserJournalKey = () => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    return `journalEntries_${currentUser.id || "default"}`
  }

  useEffect(() => {
    const userJournalKey = getUserJournalKey()
    const savedEntries = JSON.parse(localStorage.getItem(userJournalKey) || "[]")
    setEntries(savedEntries.slice(0, 5)) // Show last 5 entries
  }, [])

  const prompts = journalPrompts[selectedMood] || []

  const handleSave = () => {
    if (!content.trim()) return

    setIsSaving(true)

    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      mood: selectedMood,
      content: content.trim(),
      date: new Date().toISOString(),
      timestamp: Date.now(),
    }

    const userJournalKey = getUserJournalKey()
    const existingEntries = JSON.parse(localStorage.getItem(userJournalKey) || "[]")
    const updatedEntries = [newEntry, ...existingEntries]
    localStorage.setItem(userJournalKey, JSON.stringify(updatedEntries))

    setEntries(updatedEntries.slice(0, 5))
    setContent("")
    setSelectedPrompt("")

    setTimeout(() => {
      setIsSaving(false)
    }, 1000)
  }

  const handleDeleteEntry = (entryId: string) => {
    const userJournalKey = getUserJournalKey()
    const existingEntries = JSON.parse(localStorage.getItem(userJournalKey) || "[]")
    const updatedEntries = existingEntries.filter((entry: JournalEntry) => entry.id !== entryId)
    localStorage.setItem(userJournalKey, JSON.stringify(updatedEntries))
    setEntries(updatedEntries.slice(0, 5))
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getMoodColor = (mood: string) => {
    const colors: Record<string, string> = {
      happy: "bg-yellow-100 text-yellow-800",
      sad: "bg-blue-100 text-blue-800",
      relaxed: "bg-green-100 text-green-800",
      stressed: "bg-gray-100 text-gray-800",
      energetic: "bg-orange-100 text-orange-800",
      grateful: "bg-pink-100 text-pink-800",
      focused: "bg-amber-100 text-amber-800",
      tired: "bg-indigo-100 text-indigo-800",
    }
    return colors[mood] || "bg-gray-100 text-gray-800"
  }

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <BookOpen className="w-6 h-6 text-purple-600" />
              Journal Entry
            </CardTitle>
            <CardDescription>Take a moment to reflect on your {selectedMood} mood</CardDescription>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Writing Prompts */}
        {prompts.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-800">Writing Prompts</h3>
            <div className="grid gap-2">
              {prompts.map((prompt, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="text-left h-auto p-3 justify-start bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
                  onClick={() => {
                    setSelectedPrompt(prompt)
                    setContent(prompt + "\n\n")
                  }}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Text Area */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-800">Your Thoughts</h3>
            <div className="text-sm text-gray-500">{content.length} characters</div>
          </div>
          <Textarea
            placeholder="How are you feeling? What's on your mind? Let your thoughts flow..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[200px] resize-none border-gray-200 focus:border-purple-300 focus:ring-purple-200"
          />
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={!content.trim() || isSaving}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? "Saving..." : "Save Entry"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setContent("")
                setSelectedPrompt("")
              }}
              className="border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              Clear
            </Button>
          </div>
        </div>

        {/* Recent Entries */}
        {entries.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-800 flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Recent Entries
            </h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {entries.map((entry) => (
                <div key={entry.id} className="p-4 rounded-lg border border-gray-100 bg-gray-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className={getMoodColor(entry.mood)}>{entry.mood}</Badge>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar className="w-3 h-3" />
                        {formatDate(entry.date)}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="text-gray-400 hover:text-red-500 h-6 w-6 p-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-3">{entry.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
