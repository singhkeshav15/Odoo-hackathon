// Minimal hand-typed types matching the Phase 0 schema.
// Run `supabase gen types typescript` to regenerate from live schema.

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export type Database = {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string
          auth_user_id: string | null
          name: string
          email: string
          department_id: string | null
          role: 'employee' | 'dept_head' | 'asset_manager' | 'admin'
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['employees']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['employees']['Insert']>
      }
      departments: {
        Row: {
          id: string
          name: string
          head_employee_id: string | null
          parent_department_id: string | null
          status: 'active' | 'inactive'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['departments']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['departments']['Insert']>
      }
      asset_categories: {
        Row: {
          id: string
          name: string
          custom_fields: Json
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['asset_categories']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['asset_categories']['Insert']>
      }
      assets: {
        Row: {
          id: string
          name: string
          category_id: string
          asset_tag: string
          serial_number: string | null
          acquisition_date: string | null
          acquisition_cost: number | null
          condition: string | null
          location: string | null
          custom_field_values: Json
          is_bookable: boolean
          status: 'available' | 'allocated' | 'reserved' | 'under_maintenance' | 'lost' | 'retired' | 'disposed'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['assets']['Row'], 'id' | 'asset_tag' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['assets']['Insert']>
      }
      allocations: {
        Row: {
          id: string
          asset_id: string
          employee_id: string | null
          department_id: string | null
          allocated_at: string
          expected_return_date: string | null
          returned_at: string | null
          return_condition_notes: string | null
          status: 'active' | 'returned' | 'transferred'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['allocations']['Row'], 'id' | 'allocated_at' | 'created_at'>
        Update: Partial<Database['public']['Tables']['allocations']['Insert']>
      }
      transfer_requests: {
        Row: {
          id: string
          asset_id: string
          from_employee_id: string
          to_employee_id: string
          status: 'requested' | 'approved' | 'rejected'
          requested_at: string
          approved_by: string | null
          approved_at: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['transfer_requests']['Row'], 'id' | 'requested_at' | 'created_at'>
        Update: Partial<Database['public']['Tables']['transfer_requests']['Insert']>
      }
      bookings: {
        Row: {
          id: string
          resource_asset_id: string
          booked_by_employee_id: string
          start_time: string
          end_time: string
          status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled'
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['bookings']['Insert']>
      }
      maintenance_requests: {
        Row: {
          id: string
          asset_id: string
          raised_by_employee_id: string
          issue_description: string
          priority: 'low' | 'medium' | 'high' | 'critical'
          status: 'pending' | 'approved' | 'rejected' | 'resolved'
          approved_by: string | null
          resolved_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['maintenance_requests']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['maintenance_requests']['Insert']>
      }
      audit_cycles: {
        Row: {
          id: string
          scope_department_id: string | null
          scope_location: string | null
          date_range_start: string
          date_range_end: string
          status: 'open' | 'closed'
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['audit_cycles']['Row'], 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['audit_cycles']['Insert']>
      }
      audit_items: {
        Row: {
          id: string
          audit_cycle_id: string
          asset_id: string
          verified_by: string | null
          result: 'verified' | 'missing' | 'damaged'
          notes: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['audit_items']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['audit_items']['Insert']>
      }
      activity_logs: {
        Row: {
          id: string
          actor_employee_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          details: Json
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['activity_logs']['Row'], 'id' | 'created_at'>
        Update: never
      }
    }
  }
}
