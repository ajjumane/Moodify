"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Music, Clock, ExternalLink } from "lucide-react"

interface Playlist {
  id: string
  title: string
  duration: string
  songs: number // Added songs count field
  spotifyUrl: string
}

const moodPlaylists: Record<string, Record<string, Playlist[]>> = {
  english: {
    happy: [
      {
        id: "1",
        title: "Happy English Songs",
        duration: "3h 25m",
        songs: 57, // Added song count
        spotifyUrl: "https://open.spotify.com/playlist/0jrlHA5UmxRxJjoykf7qRY?si=bed862177407444b",
      },
      {
        id: "2",
        title: "Happy Mood Songs",
        duration: "2h 15m",
        songs: 43,
        spotifyUrl: "https://open.spotify.com/playlist/222IptTOxogeUBi0m1Yqwd?si=ac60253a44e44b9b",
      },
    ],
    sad: [
      {
        id: "4",
        title: "English Sad Songs",
        duration: "12h 18m",
        songs: 231,
        spotifyUrl: "https://open.spotify.com/playlist/25ZzkJkOuYir9kHr2CqwPQ?si=2b1ad3c95af64bf7",
      },

      {
        id: "5",
        title: "Sad English Songs",
        duration: "5h 7m",
        songs: 86,
        spotifyUrl: "https://open.spotify.com/playlist/6iVkg4nHwqNjYumzcyboqA?si=ee874c03182f4289",
      },
    ],
    relaxed: [
      {
        id: "6",
        title: "Calming English Songs",
        duration: "13h 48m",
        songs: 253,
        spotifyUrl: "https://open.spotify.com/playlist/0cj48sijCRDJ3Hatx1k1vJ?si=2c01b7f8c87f44ca",
      },
    ],
    energetic: [
      {
        id: "10",
        title: "Energetic English",
        duration: "35h 48m",
        songs: 653,
        spotifyUrl: "https://open.spotify.com/playlist/3WYmyXrEqRL1UnV3ep13ie?si=58a26b09fc0a4061",
      },

      {
        id: "11",
        title: "Workout Playlist",
        duration: "7h 4m",
        songs: 131,
        spotifyUrl: "https://open.spotify.com/playlist/2SM6rniZl84fEyMCB5KMQB?si=ace4ee2b62624160",
      },
    ],
    focused: [
      {
        id: "13",
        title: "40 Hz Binaural Beats",
        duration: "9h 36m",
        songs: 169,
        spotifyUrl: "https://open.spotify.com/playlist/2F6LyTRo99Hy7ayFFLso9t?si=ffb64178994942ca",
      },
    ],
    tired: [
      {
        id: "15",
        title: "pov:you're tired of life",
        duration: "8h 8m",
        songs: 142,
        spotifyUrl: "https://open.spotify.com/playlist/0Mu8N0AieV070JF9BUikWz?si=8760abc1c0c843ea",
      },
    ],
  },
  hindi: {
    happy: [
      {
        id: "h1",
        title: "Bollywood feel good",
        duration: "2h 30m",
        songs: 42,
        spotifyUrl: "https://open.spotify.com/playlist/1nAFuLv3VOaQ85D7BlVJj5?si=b906c7a1bacf418d",
      },
      {
        id: "h2",
        title: "Happy vibes",
        duration: "1h 45m",
        songs: 28,
        spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DWTwbZHrJRIgD?si=c75f01ccce194959",
      },
    ],
    sad: [
      {
        id: "h4",
        title: "Sad hindi love and heartbreak",
        duration: "4h 10m",
        songs: 51,
        spotifyUrl: "https://open.spotify.com/playlist/5kBpTNuBuAWIwSyxnrOw1I?si=8472989a24eb4af1",
      },
    ],
    relaxed: [
      {
        id: "h6",
        title: "Bollywood and chill",
        duration: "5h 24m",
        songs: 75,
        spotifyUrl: "https://open.spotify.com/playlist/37i9dQZF1DWX76Z8XDsZzF?si=6b18992103244bcf",
      },
    ],
    energetic: [
      {
        id: "h10",
        title: "Energetic bollywood songs",
        duration: "4h 19m",
        songs: 65,
        spotifyUrl: "https://open.spotify.com/playlist/3mSm688yR6UeaAJNf93Ydr?si=3d302c4efedd40d5",
      },
    ],
    
   
  },
  marathi: {
    happy: [
      {
        id: "m1",
        title: "Anandache Gaane",
        duration: "2h 20m",
        songs: 36,
        spotifyUrl: "https://open.spotify.com/playlist/43Gmrw5sW2fS4UDeLdBrbR?si=0d96d69d7e6642d5",
      },
      {
        id: "m2",
        title: "Utsavi Geete",
        duration: "1h 50m",
        songs: 24,
        spotifyUrl: "https://open.spotify.com/playlist/7yjOTFeRT3UQvxpp20icI1?si=bc1e1af9a793402b",
      },
    ],
    sad: [
      {
        id: "m4",
        title: "Dukhi Manachi Gaani",
        duration: "1h 45m",
        songs: 22,
        spotifyUrl: "https://open.spotify.com/playlist/1njcuK7i3zuocjYxBgMMgn?si=5a5bd6918a394c21",
      },
    ],
    
    energetic: [
      {
        id: "m10",
        title: "Urjavan Gaani",
        duration: "2h 10m",
        songs: 33,
        spotifyUrl: "https://open.spotify.com/playlist/7MpvyfpjyPwGIt2nKzKQuR?si=377f8a55789c420c",
      },
    ],
    
  },
}

interface MusicSuggestionsProps {
  selectedMood: string
  selectedLanguage: string // Added selectedLanguage prop
  onClose: () => void
}

export default function MusicSuggestions({ selectedMood, selectedLanguage, onClose }: MusicSuggestionsProps) {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setTimeout(() => {
      const languagePlaylists = moodPlaylists[selectedLanguage] || moodPlaylists.english
      setPlaylists(languagePlaylists[selectedMood] || [])
      setLoading(false)
    }, 1000)
  }, [selectedMood, selectedLanguage]) // Added selectedLanguage to dependency array

  if (loading) {
    return (
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Music className="w-5 h-5" />
            Finding perfect music for your mood...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl sm:text-2xl">
              <Music className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              <span className="text-balance">
                Music for Your {selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)} Mood
              </span>
            </CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Curated playlists to match how you're feeling
            </CardDescription>
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl sm:text-2xl">
            ×
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 sm:space-y-4">
          {playlists.map((playlist) => (
            <div
              key={playlist.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-200"
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0">
                <Music className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
              </div>

              <div className="flex-1 space-y-1 sm:space-y-2 text-center sm:text-left">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                  <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{playlist.title}</h3>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm text-gray-600">
                  <div className="flex items-center gap-1 justify-center sm:justify-start">
                    <Music className="w-3 h-3" />
                    {playlist.songs} Songs
                  </div>
                  <div className="flex items-center gap-1 justify-center sm:justify-start">
                    <Clock className="w-3 h-3" />
                    {playlist.duration}
                  </div>
                </div>
              </div>

              <Button
                size="sm"
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white border-0 shadow-sm transition-all duration-200 text-xs sm:text-sm py-2 sm:py-1.5"
                onClick={() => window.open(playlist.spotifyUrl, "_blank")}
              >
                <ExternalLink className="w-3 h-3" />
                Open in Spotify
              </Button>
            </div>
          ))}
        </div>

        {playlists.length === 0 && (
          <div className="text-center py-6 sm:py-8 text-gray-500">
            <Music className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 opacity-50" />
            <p className="text-sm sm:text-base">No playlists found for this mood. Try selecting a different mood!</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
