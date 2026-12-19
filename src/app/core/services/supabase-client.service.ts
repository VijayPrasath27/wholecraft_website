import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { Database } from '../models/supabase-database.model';

@Injectable({ providedIn: 'root' })
export class SupabaseClientService {
  private instance: SupabaseClient<Database> | null = null;

  get client(): SupabaseClient<Database> {
    if (!environment.supabaseUrl || !environment.supabasePublishableKey) {
      throw new Error('Supabase URL and publishable key are not configured.');
    }

    this.instance ??= createClient<Database>(
      environment.supabaseUrl,
      environment.supabasePublishableKey,
      { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } },
    );
    return this.instance;
  }
}
