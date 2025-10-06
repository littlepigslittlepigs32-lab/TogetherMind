export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          updated_at?: string
        }
      }
      mood_entries: {
        Row: {
          id: string
          user_id: string
          mood_value: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          mood_value: number
          notes?: string | null
          created_at?: string
        }
        Update: {
          mood_value?: number
          notes?: string | null
        }
      }
      journal_entries: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          tags: string[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          content: string
          tags?: string[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          content?: string
          tags?: string[] | null
          updated_at?: string
        }
      }
      goals: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          target: number
          progress: number
          streak: number
          category: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          target?: number
          progress?: number
          streak?: number
          category?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          title?: string
          description?: string | null
          target?: number
          progress?: number
          streak?: number
          category?: string
          updated_at?: string
        }
      }
      articles: {
        Row: {
          id: string
          title: string
          content: string
          category: string
          read_time: number
          author: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          content: string
          category: string
          read_time?: number
          author?: string | null
          created_at?: string
        }
        Update: {
          title?: string
          content?: string
          category?: string
          read_time?: number
          author?: string | null
        }
      }
      user_articles: {
        Row: {
          id: string
          user_id: string
          article_id: string
          read_status: boolean
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          article_id: string
          read_status?: boolean
          read_at?: string | null
          created_at?: string
        }
        Update: {
          read_status?: boolean
          read_at?: string | null
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
  }
}
