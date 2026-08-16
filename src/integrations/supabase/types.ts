export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      app_changelog: {
        Row: {
          created_at: string
          description: string | null
          id: string
          published: boolean
          title: string
          version: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          title: string
          version?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          published?: boolean
          title?: string
          version?: string | null
        }
        Relationships: []
      }
      bike_logs: {
        Row: {
          created_at: string
          distance_km: number | null
          distance_mi: number | null
          duration_min: number | null
          id: string
          notes: string | null
          plan_key: string | null
          program_instance_id: string | null
          rpe: number | null
          scheduled_session_id: string | null
          session_date: string
          session_type: string
          time_seconds: number | null
          user_id: string
          week_number: number | null
        }
        Insert: {
          created_at?: string
          distance_km?: number | null
          distance_mi?: number | null
          duration_min?: number | null
          id?: string
          notes?: string | null
          plan_key?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date: string
          session_type: string
          time_seconds?: number | null
          user_id: string
          week_number?: number | null
        }
        Update: {
          created_at?: string
          distance_km?: number | null
          distance_mi?: number | null
          duration_min?: number | null
          id?: string
          notes?: string | null
          plan_key?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date?: string
          session_type?: string
          time_seconds?: number | null
          user_id?: string
          week_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bike_logs_program_instance_id_fkey"
            columns: ["program_instance_id"]
            isOneToOne: false
            referencedRelation: "program_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bike_logs_scheduled_session_id_fkey"
            columns: ["scheduled_session_id"]
            isOneToOne: false
            referencedRelation: "scheduled_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      conditioning_logs: {
        Row: {
          conditioning_type: string
          created_at: string
          duration_min: number | null
          id: string
          modality: string | null
          notes: string | null
          program_instance_id: string | null
          rpe: number | null
          scheduled_session_id: string | null
          session_date: string
          status: string
          user_id: string
          week_number: number | null
        }
        Insert: {
          conditioning_type: string
          created_at?: string
          duration_min?: number | null
          id?: string
          modality?: string | null
          notes?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date: string
          status?: string
          user_id: string
          week_number?: number | null
        }
        Update: {
          conditioning_type?: string
          created_at?: string
          duration_min?: number | null
          id?: string
          modality?: string | null
          notes?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date?: string
          status?: string
          user_id?: string
          week_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "conditioning_logs_program_instance_id_fkey"
            columns: ["program_instance_id"]
            isOneToOne: false
            referencedRelation: "program_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conditioning_logs_scheduled_session_id_fkey"
            columns: ["scheduled_session_id"]
            isOneToOne: false
            referencedRelation: "scheduled_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      crossfit_logs: {
        Row: {
          created_at: string | null
          day_number: number
          id: string
          metcon_name: string | null
          metcon_score: string | null
          metcon_score_type: string | null
          notes: string | null
          plan_key: string
          program_instance_id: string | null
          rpe: number | null
          scale_option: string | null
          scheduled_session_id: string | null
          session_date: string
          strength_exercise: string | null
          strength_reps: number | null
          strength_weight_lb: number | null
          user_id: string
          week_number: number
        }
        Insert: {
          created_at?: string | null
          day_number: number
          id?: string
          metcon_name?: string | null
          metcon_score?: string | null
          metcon_score_type?: string | null
          notes?: string | null
          plan_key: string
          program_instance_id?: string | null
          rpe?: number | null
          scale_option?: string | null
          scheduled_session_id?: string | null
          session_date: string
          strength_exercise?: string | null
          strength_reps?: number | null
          strength_weight_lb?: number | null
          user_id: string
          week_number: number
        }
        Update: {
          created_at?: string | null
          day_number?: number
          id?: string
          metcon_name?: string | null
          metcon_score?: string | null
          metcon_score_type?: string | null
          notes?: string | null
          plan_key?: string
          program_instance_id?: string | null
          rpe?: number | null
          scale_option?: string | null
          scheduled_session_id?: string | null
          session_date?: string
          strength_exercise?: string | null
          strength_reps?: number | null
          strength_weight_lb?: number | null
          user_id?: string
          week_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "crossfit_logs_program_instance_id_fkey"
            columns: ["program_instance_id"]
            isOneToOne: false
            referencedRelation: "program_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crossfit_logs_scheduled_session_id_fkey"
            columns: ["scheduled_session_id"]
            isOneToOne: false
            referencedRelation: "scheduled_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      event_results: {
        Row: {
          bike_time_seconds: number | null
          completed_at: string
          created_at: string
          event_key: string
          id: string
          notes: string | null
          run_time_seconds: number | null
          swim_time_seconds: number | null
          total_time_seconds: number
          user_id: string
        }
        Insert: {
          bike_time_seconds?: number | null
          completed_at?: string
          created_at?: string
          event_key: string
          id?: string
          notes?: string | null
          run_time_seconds?: number | null
          swim_time_seconds?: number | null
          total_time_seconds: number
          user_id: string
        }
        Update: {
          bike_time_seconds?: number | null
          completed_at?: string
          created_at?: string
          event_key?: string
          id?: string
          notes?: string | null
          run_time_seconds?: number | null
          swim_time_seconds?: number | null
          total_time_seconds?: number
          user_id?: string
        }
        Relationships: []
      }
      exercise_logs: {
        Row: {
          created_at: string
          exercise_name: string
          id: string
          reps: number | null
          rpe: number | null
          user_id: string
          weight: number | null
          workout_log_id: string
        }
        Insert: {
          created_at?: string
          exercise_name: string
          id?: string
          reps?: number | null
          rpe?: number | null
          user_id: string
          weight?: number | null
          workout_log_id: string
        }
        Update: {
          created_at?: string
          exercise_name?: string
          id?: string
          reps?: number | null
          rpe?: number | null
          user_id?: string
          weight?: number | null
          workout_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_logs_workout_log_id_fkey"
            columns: ["workout_log_id"]
            isOneToOne: false
            referencedRelation: "workout_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      exercise_progress: {
        Row: {
          exercise_name: string
          id: string
          last_completed_at: string | null
          last_reps: number | null
          last_rpe: number | null
          last_sets: number | null
          last_weight: number | null
          streak_success: number
          suggested_weight: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          exercise_name: string
          id?: string
          last_completed_at?: string | null
          last_reps?: number | null
          last_rpe?: number | null
          last_sets?: number | null
          last_weight?: number | null
          streak_success?: number
          suggested_weight?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          exercise_name?: string
          id?: string
          last_completed_at?: string | null
          last_reps?: number | null
          last_rpe?: number | null
          last_sets?: number | null
          last_weight?: number | null
          streak_success?: number
          suggested_weight?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      gsc_inspection_runs: {
        Row: {
          coverage_state: string | null
          crawled_as: string | null
          created_at: string
          google_canonical: string | null
          id: string
          indexing_state: string | null
          last_crawl_time: string | null
          page_fetch_state: string | null
          ran_at: string
          raw: Json | null
          robots_txt_state: string | null
          url: string
          user_canonical: string | null
          verdict: string | null
        }
        Insert: {
          coverage_state?: string | null
          crawled_as?: string | null
          created_at?: string
          google_canonical?: string | null
          id?: string
          indexing_state?: string | null
          last_crawl_time?: string | null
          page_fetch_state?: string | null
          ran_at?: string
          raw?: Json | null
          robots_txt_state?: string | null
          url: string
          user_canonical?: string | null
          verdict?: string | null
        }
        Update: {
          coverage_state?: string | null
          crawled_as?: string | null
          created_at?: string
          google_canonical?: string | null
          id?: string
          indexing_state?: string | null
          last_crawl_time?: string | null
          page_fetch_state?: string | null
          ran_at?: string
          raw?: Json | null
          robots_txt_state?: string | null
          url?: string
          user_canonical?: string | null
          verdict?: string | null
        }
        Relationships: []
      }
      gsc_inspection_summaries: {
        Row: {
          change_count: number
          created_at: string
          id: string
          ran_at: string
          summary: Json
        }
        Insert: {
          change_count?: number
          created_at?: string
          id?: string
          ran_at?: string
          summary: Json
        }
        Update: {
          change_count?: number
          created_at?: string
          id?: string
          ran_at?: string
          summary?: Json
        }
        Relationships: []
      }
      hero_wod_results: {
        Row: {
          completed_at: string
          created_at: string
          id: string
          notes: string | null
          reps: number | null
          rounds: number | null
          scaled: string | null
          score_type: string
          time_seconds: number | null
          user_id: string
          wod_key: string
          wod_name: string
        }
        Insert: {
          completed_at?: string
          created_at?: string
          id?: string
          notes?: string | null
          reps?: number | null
          rounds?: number | null
          scaled?: string | null
          score_type: string
          time_seconds?: number | null
          user_id: string
          wod_key: string
          wod_name: string
        }
        Update: {
          completed_at?: string
          created_at?: string
          id?: string
          notes?: string | null
          reps?: number | null
          rounds?: number | null
          scaled?: string | null
          score_type?: string
          time_seconds?: number | null
          user_id?: string
          wod_key?: string
          wod_name?: string
        }
        Relationships: []
      }
      hyrox_logs: {
        Row: {
          avg_run_pace: string | null
          avg_station_time: number | null
          conditioning_name: string | null
          conditioning_score: string | null
          conditioning_type: string | null
          created_at: string
          day_number: number
          id: string
          notes: string | null
          plan_key: string
          program_instance_id: string | null
          rpe: number | null
          running_splits: Json | null
          scale_option: string | null
          scheduled_session_id: string | null
          session_date: string
          session_type: string | null
          station_times: Json | null
          strength_exercise: string | null
          strength_reps: number | null
          strength_weight_lb: number | null
          total_time_seconds: number | null
          user_id: string
          week_number: number
        }
        Insert: {
          avg_run_pace?: string | null
          avg_station_time?: number | null
          conditioning_name?: string | null
          conditioning_score?: string | null
          conditioning_type?: string | null
          created_at?: string
          day_number: number
          id?: string
          notes?: string | null
          plan_key: string
          program_instance_id?: string | null
          rpe?: number | null
          running_splits?: Json | null
          scale_option?: string | null
          scheduled_session_id?: string | null
          session_date: string
          session_type?: string | null
          station_times?: Json | null
          strength_exercise?: string | null
          strength_reps?: number | null
          strength_weight_lb?: number | null
          total_time_seconds?: number | null
          user_id: string
          week_number: number
        }
        Update: {
          avg_run_pace?: string | null
          avg_station_time?: number | null
          conditioning_name?: string | null
          conditioning_score?: string | null
          conditioning_type?: string | null
          created_at?: string
          day_number?: number
          id?: string
          notes?: string | null
          plan_key?: string
          program_instance_id?: string | null
          rpe?: number | null
          running_splits?: Json | null
          scale_option?: string | null
          scheduled_session_id?: string | null
          session_date?: string
          session_type?: string | null
          station_times?: Json | null
          strength_exercise?: string | null
          strength_reps?: number | null
          strength_weight_lb?: number | null
          total_time_seconds?: number | null
          user_id?: string
          week_number?: number
        }
        Relationships: []
      }
      macro_addon_status: {
        Row: {
          created_at: string
          current_period_end: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_period_end?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_period_end?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      macro_favorite_meals: {
        Row: {
          calories: number
          carbs_g: number
          created_at: string
          description: string | null
          fat_g: number
          fiber_g: number
          id: string
          items: Json
          last_used_at: string | null
          meal_name: string
          meal_type: string
          net_carbs_g: number
          protein_g: number
          updated_at: string
          use_count: number
          user_id: string
        }
        Insert: {
          calories?: number
          carbs_g?: number
          created_at?: string
          description?: string | null
          fat_g?: number
          fiber_g?: number
          id?: string
          items?: Json
          last_used_at?: string | null
          meal_name: string
          meal_type?: string
          net_carbs_g?: number
          protein_g?: number
          updated_at?: string
          use_count?: number
          user_id: string
        }
        Update: {
          calories?: number
          carbs_g?: number
          created_at?: string
          description?: string | null
          fat_g?: number
          fiber_g?: number
          id?: string
          items?: Json
          last_used_at?: string | null
          meal_name?: string
          meal_type?: string
          net_carbs_g?: number
          protein_g?: number
          updated_at?: string
          use_count?: number
          user_id?: string
        }
        Relationships: []
      }
      macro_meals: {
        Row: {
          calories: number
          carbs_g: number
          created_at: string
          description: string | null
          fat_g: number
          fiber_g: number
          id: string
          is_estimate: boolean
          is_planned: boolean
          items: Json
          log_date: string
          meal_name: string
          meal_type: string
          net_carbs_g: number
          photo_path: string | null
          protein_g: number
          updated_at: string
          user_id: string
        }
        Insert: {
          calories?: number
          carbs_g?: number
          created_at?: string
          description?: string | null
          fat_g?: number
          fiber_g?: number
          id?: string
          is_estimate?: boolean
          is_planned?: boolean
          items?: Json
          log_date?: string
          meal_name: string
          meal_type?: string
          net_carbs_g?: number
          photo_path?: string | null
          protein_g?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          calories?: number
          carbs_g?: number
          created_at?: string
          description?: string | null
          fat_g?: number
          fiber_g?: number
          id?: string
          is_estimate?: boolean
          is_planned?: boolean
          items?: Json
          log_date?: string
          meal_name?: string
          meal_type?: string
          net_carbs_g?: number
          photo_path?: string | null
          protein_g?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      macro_profiles: {
        Row: {
          age: number | null
          calorie_target: number | null
          carb_pref: string | null
          created_at: string
          dietary_restrictions: string | null
          fat_pref: string | null
          goal_weight_lb: number | null
          height_in: number | null
          medical_notes: string | null
          primary_goal: string | null
          protein_target: number | null
          sex: string | null
          timezone: string | null
          updated_at: string
          user_id: string
          weekly_training: string | null
          weight_lb: number | null
        }
        Insert: {
          age?: number | null
          calorie_target?: number | null
          carb_pref?: string | null
          created_at?: string
          dietary_restrictions?: string | null
          fat_pref?: string | null
          goal_weight_lb?: number | null
          height_in?: number | null
          medical_notes?: string | null
          primary_goal?: string | null
          protein_target?: number | null
          sex?: string | null
          timezone?: string | null
          updated_at?: string
          user_id: string
          weekly_training?: string | null
          weight_lb?: number | null
        }
        Update: {
          age?: number | null
          calorie_target?: number | null
          carb_pref?: string | null
          created_at?: string
          dietary_restrictions?: string | null
          fat_pref?: string | null
          goal_weight_lb?: number | null
          height_in?: number | null
          medical_notes?: string | null
          primary_goal?: string | null
          protein_target?: number | null
          sex?: string | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
          weekly_training?: string | null
          weight_lb?: number | null
        }
        Relationships: []
      }
      mission_debriefs: {
        Row: {
          avg_rpe: number | null
          created_at: string | null
          id: string
          notes: string | null
          total_exercises: number
          total_reps: number
          total_volume: number
          user_id: string
          workout_log_id: string
          workout_title: string | null
        }
        Insert: {
          avg_rpe?: number | null
          created_at?: string | null
          id?: string
          notes?: string | null
          total_exercises?: number
          total_reps?: number
          total_volume?: number
          user_id: string
          workout_log_id: string
          workout_title?: string | null
        }
        Update: {
          avg_rpe?: number | null
          created_at?: string | null
          id?: string
          notes?: string | null
          total_exercises?: number
          total_reps?: number
          total_volume?: number
          user_id?: string
          workout_log_id?: string
          workout_title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_debriefs_workout_log_id_fkey"
            columns: ["workout_log_id"]
            isOneToOne: false
            referencedRelation: "workout_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          availability_days_per_week: number | null
          avatar_url: string | null
          bike_baselines: Json | null
          bike_plan_key: string | null
          created_at: string | null
          crossfit_days: number[] | null
          crossfit_explanation_seen: boolean | null
          crossfit_plan_enabled: boolean | null
          crossfit_plan_key: string | null
          crossfit_start_date: string | null
          current_activities: string[] | null
          email: string | null
          equipment: string[] | null
          experience_level: string | null
          focus_mode: string | null
          full_name: string | null
          height_in: number | null
          id: string
          lift_plan_enabled: boolean | null
          lifting_days_per_week: number | null
          lifting_template_pref: string | null
          limitations: string[] | null
          limitations_other: string | null
          onboarding_answers: Json | null
          onboarding_complete: boolean | null
          primary_goals: string[] | null
          run_baselines: Json | null
          run_plan_key: string | null
          session_length_pref: string | null
          swim_plan_key: string | null
          training_days: number[] | null
          training_focus: string | null
          updated_at: string | null
          weight_lb: number | null
        }
        Insert: {
          availability_days_per_week?: number | null
          avatar_url?: string | null
          bike_baselines?: Json | null
          bike_plan_key?: string | null
          created_at?: string | null
          crossfit_days?: number[] | null
          crossfit_explanation_seen?: boolean | null
          crossfit_plan_enabled?: boolean | null
          crossfit_plan_key?: string | null
          crossfit_start_date?: string | null
          current_activities?: string[] | null
          email?: string | null
          equipment?: string[] | null
          experience_level?: string | null
          focus_mode?: string | null
          full_name?: string | null
          height_in?: number | null
          id: string
          lift_plan_enabled?: boolean | null
          lifting_days_per_week?: number | null
          lifting_template_pref?: string | null
          limitations?: string[] | null
          limitations_other?: string | null
          onboarding_answers?: Json | null
          onboarding_complete?: boolean | null
          primary_goals?: string[] | null
          run_baselines?: Json | null
          run_plan_key?: string | null
          session_length_pref?: string | null
          swim_plan_key?: string | null
          training_days?: number[] | null
          training_focus?: string | null
          updated_at?: string | null
          weight_lb?: number | null
        }
        Update: {
          availability_days_per_week?: number | null
          avatar_url?: string | null
          bike_baselines?: Json | null
          bike_plan_key?: string | null
          created_at?: string | null
          crossfit_days?: number[] | null
          crossfit_explanation_seen?: boolean | null
          crossfit_plan_enabled?: boolean | null
          crossfit_plan_key?: string | null
          crossfit_start_date?: string | null
          current_activities?: string[] | null
          email?: string | null
          equipment?: string[] | null
          experience_level?: string | null
          focus_mode?: string | null
          full_name?: string | null
          height_in?: number | null
          id?: string
          lift_plan_enabled?: boolean | null
          lifting_days_per_week?: number | null
          lifting_template_pref?: string | null
          limitations?: string[] | null
          limitations_other?: string | null
          onboarding_answers?: Json | null
          onboarding_complete?: boolean | null
          primary_goals?: string[] | null
          run_baselines?: Json | null
          run_plan_key?: string | null
          session_length_pref?: string | null
          swim_plan_key?: string | null
          training_days?: number[] | null
          training_focus?: string | null
          updated_at?: string | null
          weight_lb?: number | null
        }
        Relationships: []
      }
      program_instances: {
        Row: {
          created_at: string
          id: string
          settings: Json | null
          status: string
          template_key: string | null
          track_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          settings?: Json | null
          status?: string
          template_key?: string | null
          track_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          settings?: Json | null
          status?: string
          template_key?: string | null
          track_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      review_request_log: {
        Row: {
          created_at: string
          email: string
          followup_sent_at: string | null
          id: string
          initial_sent_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          followup_sent_at?: string | null
          id?: string
          initial_sent_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          followup_sent_at?: string | null
          id?: string
          initial_sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          approved: boolean
          body: string
          created_at: string
          display_name: string
          id: string
          rating: number
          title: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          approved?: boolean
          body: string
          created_at?: string
          display_name: string
          id?: string
          rating: number
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          approved?: boolean
          body?: string
          created_at?: string
          display_name?: string
          id?: string
          rating?: number
          title?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      run_logs: {
        Row: {
          created_at: string
          distance_mi: number | null
          duration_min: number | null
          id: string
          notes: string | null
          plan_key: string | null
          program_instance_id: string | null
          rpe: number | null
          scheduled_session_id: string | null
          session_date: string
          session_type: string
          time_seconds: number | null
          user_id: string
          week_number: number | null
        }
        Insert: {
          created_at?: string
          distance_mi?: number | null
          duration_min?: number | null
          id?: string
          notes?: string | null
          plan_key?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date: string
          session_type: string
          time_seconds?: number | null
          user_id: string
          week_number?: number | null
        }
        Update: {
          created_at?: string
          distance_mi?: number | null
          duration_min?: number | null
          id?: string
          notes?: string | null
          plan_key?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date?: string
          session_type?: string
          time_seconds?: number | null
          user_id?: string
          week_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "run_logs_program_instance_id_fkey"
            columns: ["program_instance_id"]
            isOneToOne: false
            referencedRelation: "program_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "run_logs_scheduled_session_id_fkey"
            columns: ["scheduled_session_id"]
            isOneToOne: false
            referencedRelation: "scheduled_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_sessions: {
        Row: {
          created_at: string
          day_index: number | null
          id: string
          modality: string | null
          payload: Json | null
          program_instance_id: string
          session_date: string
          title: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          day_index?: number | null
          id?: string
          modality?: string | null
          payload?: Json | null
          program_instance_id: string
          session_date: string
          title?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          day_index?: number | null
          id?: string
          modality?: string | null
          payload?: Json | null
          program_instance_id?: string
          session_date?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      session_completions: {
        Row: {
          completed_at: string
          id: string
          modality: string
          scheduled_session_id: string
          session_date: string
          summary: Json | null
          user_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          modality: string
          scheduled_session_id: string
          session_date: string
          summary?: Json | null
          user_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          modality?: string
          scheduled_session_id?: string
          session_date?: string
          summary?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_completions_scheduled_session_id_fkey"
            columns: ["scheduled_session_id"]
            isOneToOne: false
            referencedRelation: "scheduled_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      strength_log_exercises: {
        Row: {
          created_at: string
          exercise_key: string | null
          exercise_name: string
          id: string
          order_index: number
          slot_key: string | null
          strength_log_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_key?: string | null
          exercise_name: string
          id?: string
          order_index?: number
          slot_key?: string | null
          strength_log_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          exercise_key?: string | null
          exercise_name?: string
          id?: string
          order_index?: number
          slot_key?: string | null
          strength_log_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "strength_log_exercises_strength_log_id_fkey"
            columns: ["strength_log_id"]
            isOneToOne: false
            referencedRelation: "strength_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      strength_log_sets: {
        Row: {
          created_at: string
          id: string
          is_complete: boolean
          reps: number | null
          rpe: number | null
          set_index: number
          strength_log_exercise_id: string
          user_id: string
          weight: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_complete?: boolean
          reps?: number | null
          rpe?: number | null
          set_index?: number
          strength_log_exercise_id: string
          user_id: string
          weight?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          is_complete?: boolean
          reps?: number | null
          rpe?: number | null
          set_index?: number
          strength_log_exercise_id?: string
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "strength_log_sets_strength_log_exercise_id_fkey"
            columns: ["strength_log_exercise_id"]
            isOneToOne: false
            referencedRelation: "strength_log_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      strength_logs: {
        Row: {
          created_at: string
          day_index: number | null
          id: string
          notes: string | null
          program_key: string | null
          rpe: number | null
          session_date: string
          updated_at: string
          user_id: string
          workout_id: string | null
        }
        Insert: {
          created_at?: string
          day_index?: number | null
          id?: string
          notes?: string | null
          program_key?: string | null
          rpe?: number | null
          session_date: string
          updated_at?: string
          user_id: string
          workout_id?: string | null
        }
        Update: {
          created_at?: string
          day_index?: number | null
          id?: string
          notes?: string | null
          program_key?: string | null
          rpe?: number | null
          session_date?: string
          updated_at?: string
          user_id?: string
          workout_id?: string | null
        }
        Relationships: []
      }
      subscription_status: {
        Row: {
          comp_access: boolean | null
          comp_granted_at: string | null
          comp_granted_by: string | null
          current_period_end: string | null
          plan: string | null
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_ends_at: string | null
          trial_used_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          comp_access?: boolean | null
          comp_granted_at?: string | null
          comp_granted_by?: string | null
          current_period_end?: string | null
          plan?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          trial_used_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comp_access?: boolean | null
          comp_granted_at?: string | null
          comp_granted_by?: string | null
          current_period_end?: string | null
          plan?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          trial_used_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      swim_logs: {
        Row: {
          created_at: string
          distance_m: number | null
          duration_min: number | null
          id: string
          notes: string | null
          plan_key: string | null
          program_instance_id: string | null
          rpe: number | null
          scheduled_session_id: string | null
          session_date: string
          session_type: string
          time_seconds: number | null
          user_id: string
          week_number: number | null
        }
        Insert: {
          created_at?: string
          distance_m?: number | null
          duration_min?: number | null
          id?: string
          notes?: string | null
          plan_key?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date: string
          session_type: string
          time_seconds?: number | null
          user_id: string
          week_number?: number | null
        }
        Update: {
          created_at?: string
          distance_m?: number | null
          duration_min?: number | null
          id?: string
          notes?: string | null
          plan_key?: string | null
          program_instance_id?: string | null
          rpe?: number | null
          scheduled_session_id?: string | null
          session_date?: string
          session_type?: string
          time_seconds?: number | null
          user_id?: string
          week_number?: number | null
        }
        Relationships: []
      }
      track_settings: {
        Row: {
          days_per_week: number | null
          enabled: boolean
          id: string
          modality: string
          start_date: string | null
          template_key: string | null
          training_days: number[] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          days_per_week?: number | null
          enabled?: boolean
          id?: string
          modality: string
          start_date?: string | null
          template_key?: string | null
          training_days?: number[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          days_per_week?: number | null
          enabled?: boolean
          id?: string
          modality?: string
          start_date?: string | null
          template_key?: string | null
          training_days?: number[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      training_blocks: {
        Row: {
          block_sequence: number | null
          created_at: string | null
          deload_enabled: boolean | null
          deload_week: number | null
          end_date: string | null
          id: string
          modality: string | null
          start_date: string | null
          status: string | null
          template_key: string | null
          title: string | null
          training_days: number[] | null
          user_id: string
          variant_cycle: number | null
          weeks: number | null
        }
        Insert: {
          block_sequence?: number | null
          created_at?: string | null
          deload_enabled?: boolean | null
          deload_week?: number | null
          end_date?: string | null
          id?: string
          modality?: string | null
          start_date?: string | null
          status?: string | null
          template_key?: string | null
          title?: string | null
          training_days?: number[] | null
          user_id: string
          variant_cycle?: number | null
          weeks?: number | null
        }
        Update: {
          block_sequence?: number | null
          created_at?: string | null
          deload_enabled?: boolean | null
          deload_week?: number | null
          end_date?: string | null
          id?: string
          modality?: string | null
          start_date?: string | null
          status?: string | null
          template_key?: string | null
          title?: string | null
          training_days?: number[] | null
          user_id?: string
          variant_cycle?: number | null
          weeks?: number | null
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          admin_notes: string | null
          app_version: string | null
          created_at: string
          id: string
          message: string
          metadata: Json | null
          priority: string | null
          route: string | null
          status: string
          type: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          app_version?: string | null
          created_at?: string
          id?: string
          message: string
          metadata?: Json | null
          priority?: string | null
          route?: string | null
          status?: string
          type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          app_version?: string | null
          created_at?: string
          id?: string
          message?: string
          metadata?: Json | null
          priority?: string | null
          route?: string | null
          status?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      week_schedules: {
        Row: {
          created_at: string
          days: Json
          id: string
          updated_at: string
          user_id: string
          week_start_date: string
        }
        Insert: {
          created_at?: string
          days: Json
          id?: string
          updated_at?: string
          user_id: string
          week_start_date: string
        }
        Update: {
          created_at?: string
          days?: Json
          id?: string
          updated_at?: string
          user_id?: string
          week_start_date?: string
        }
        Relationships: []
      }
      workout_items: {
        Row: {
          id: string
          intensity: string | null
          item_type: string | null
          name: string | null
          notes: string | null
          order_index: number | null
          reps: string | null
          rest_seconds: number | null
          sets: number | null
          slot_key: string | null
          user_id: string
          workout_id: string
        }
        Insert: {
          id?: string
          intensity?: string | null
          item_type?: string | null
          name?: string | null
          notes?: string | null
          order_index?: number | null
          reps?: string | null
          rest_seconds?: number | null
          sets?: number | null
          slot_key?: string | null
          user_id: string
          workout_id: string
        }
        Update: {
          id?: string
          intensity?: string | null
          item_type?: string | null
          name?: string | null
          notes?: string | null
          order_index?: number | null
          reps?: string | null
          rest_seconds?: number | null
          sets?: number | null
          slot_key?: string | null
          user_id?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_items_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_logs: {
        Row: {
          completed_at: string | null
          id: string
          notes: string | null
          rpe: number | null
          user_id: string
          workout_id: string
        }
        Insert: {
          completed_at?: string | null
          id?: string
          notes?: string | null
          rpe?: number | null
          user_id: string
          workout_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          notes?: string | null
          rpe?: number | null
          user_id?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_logs_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          block_id: string
          created_at: string | null
          day_index: number | null
          id: string
          title: string | null
          user_id: string
        }
        Insert: {
          block_id: string
          created_at?: string | null
          day_index?: number | null
          id?: string
          title?: string | null
          user_id: string
        }
        Update: {
          block_id?: string
          created_at?: string | null
          day_index?: number | null
          id?: string
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workouts_block_id_fkey"
            columns: ["block_id"]
            isOneToOne: false
            referencedRelation: "training_blocks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
      is_feedback_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "operator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "operator"],
    },
  },
} as const
