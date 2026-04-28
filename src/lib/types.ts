export interface Room {
  id: string
  name: string
  url_slug: string
  creator: string
  description: string
  max_games_per_user: number
  total_slots: number
  closes_at: string
  apworld_file: string
  created: string
  updated: string
  // expand
  expand?: {
    creator?: User
  }
}

export interface Slot {
  id: string
  room: string
  slot_number: number
  slot_name: string
  game_name: string
  submitter: string
  yaml_file: string
  created: string
  updated: string
  expand?: {
    submitter?: User
  }
}

export interface User {
  id: string
  username: string
  email: string
  name: string
  avatar: string
}
