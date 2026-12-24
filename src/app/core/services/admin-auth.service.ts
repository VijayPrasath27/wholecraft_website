import { Injectable, signal } from '@angular/core';
import { AdminUserRow } from '../models/supabase-database.model';
import { SupabaseClientService } from './supabase-client.service';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  readonly adminUser = signal<AdminUserRow | null>(null);

  constructor(private readonly supabase: SupabaseClientService) {}

  async signIn(email: string, password: string): Promise<AdminUserRow> {
    const client = this.supabase.client;
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const adminUser = await this.findAdmin(data.user.id);
    if (!adminUser) {
      const { error: signOutError } = await client.auth.signOut();
      if (signOutError) throw signOutError;
      throw new Error('This account is not listed in ADMIN_USERS. Ask a project owner to grant admin access.');
    }

    this.adminUser.set(adminUser);
    return adminUser;
  }

  async isAuthorized(): Promise<boolean> {
    const client = this.supabase.client;
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    const userId = data.session?.user.id;
    if (!userId) {
      this.adminUser.set(null);
      return false;
    }

    const adminUser = await this.findAdmin(userId);
    if (!adminUser) {
      const { error: signOutError } = await client.auth.signOut();
      if (signOutError) throw signOutError;
      this.adminUser.set(null);
      return false;
    }

    this.adminUser.set(adminUser);
    return true;
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.client.auth.signOut();
    if (error) throw error;
    this.adminUser.set(null);
  }

  private async findAdmin(userId: string): Promise<AdminUserRow | null> {
    const { data, error } = await this.supabase.client
      .from('admin_users')
      .select('user_id, display_name, created_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(
        `Could not verify ADMIN_USERS access. Check the table and its select RLS policy. ${error.message}`,
      );
    }
    return data;
  }
}
