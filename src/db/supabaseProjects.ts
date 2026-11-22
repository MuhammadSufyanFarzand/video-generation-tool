import { getSupabaseServerClient, SupabaseConfigError } from '../lib/supabaseServer.ts';

export interface StudioUserRecord {
  ownerUid: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  lastProjectId: string | null;
}

export interface StudioProjectSummaryRecord {
  id: string;
  title: string;
  aspectRatio: string;
  itemCount: number;
  durationSec: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudioProjectFullRecord extends StudioProjectSummaryRecord {
  projectJson: unknown;
}

interface RawProjectRow {
  id: string;
  title: string;
  aspect_ratio: string;
  item_count: number;
  duration_sec: number;
  project_json?: unknown;
  created_at: string;
  updated_at: string;
}

function mapSummaryRow(row: RawProjectRow): StudioProjectSummaryRecord {
  return {
    id: row.id,
    title: row.title,
    aspectRatio: row.aspect_ratio,
    itemCount: Number(row.item_count) || 0,
    durationSec: Number(row.duration_sec) || 12,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapFullRow(row: RawProjectRow): StudioProjectFullRecord {
  return {
    ...mapSummaryRow(row),
    projectJson: row.project_json,
  };
}

function handleSupabaseError(context: string, err: unknown): never {
  if (err instanceof SupabaseConfigError) {
    throw err;
  }
  const errObj = err as { code?: string; message?: string } | null;
  console.error(`[Supabase:${context}]`, errObj?.code || '', errObj?.message || err);

  if (errObj?.code === '42P01' || errObj?.message?.includes('does not exist')) {
    throw new Error(
      'Supabase tables are missing. Please run supabase/schema.sql inside your Supabase SQL Editor.'
    );
  }
  throw new Error('Unable to complete Supabase request. Please try again.');
}

export async function upsertStudioUser(
  ownerUid: string,
  email: string,
  displayName?: string | null,
  avatarUrl?: string | null
): Promise<StudioUserRecord> {
  const supabase = getSupabaseServerClient();

  const { data: existing, error: fetchErr } = await supabase
    .from('studio_users')
    .select('owner_uid, email, display_name, avatar_url, last_project_id')
    .eq('owner_uid', ownerUid)
    .maybeSingle();

  if (fetchErr) {
    handleSupabaseError('upsertStudioUser:select', fetchErr);
  }

  if (existing) {
    const { data: updated, error: updateErr } = await supabase
      .from('studio_users')
      .update({
        email,
        display_name: displayName ?? existing.display_name,
        avatar_url: avatarUrl ?? existing.avatar_url,
      })
      .eq('owner_uid', ownerUid)
      .select('owner_uid, email, display_name, avatar_url, last_project_id')
      .single();

    if (updateErr || !updated) {
      handleSupabaseError('upsertStudioUser:update', updateErr);
    }

    return {
      ownerUid: updated.owner_uid,
      email: updated.email,
      displayName: updated.display_name,
      avatarUrl: updated.avatar_url,
      lastProjectId: updated.last_project_id ?? null,
    };
  }

  const { data: inserted, error: insertErr } = await supabase
    .from('studio_users')
    .insert({
      owner_uid: ownerUid,
      email,
      display_name: displayName ?? null,
      avatar_url: avatarUrl ?? null,
    })
    .select('owner_uid, email, display_name, avatar_url, last_project_id')
    .single();

  if (insertErr || !inserted) {
    handleSupabaseError('upsertStudioUser:insert', insertErr);
  }

  return {
    ownerUid: inserted.owner_uid,
    email: inserted.email,
    displayName: inserted.display_name,
    avatarUrl: inserted.avatar_url,
    lastProjectId: inserted.last_project_id ?? null,
  };
}

export async function setUserLastProjectId(
  ownerUid: string,
  projectId: string | null
): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from('studio_users')
    .update({ last_project_id: projectId })
    .eq('owner_uid', ownerUid);

  if (error) {
    handleSupabaseError('setUserLastProjectId', error);
  }
}

export async function listUserProjects(
  ownerUid: string
): Promise<StudioProjectSummaryRecord[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('studio_projects')
    .select('id, title, aspect_ratio, item_count, duration_sec, created_at, updated_at')
    .eq('owner_uid', ownerUid)
    .order('updated_at', { ascending: false })
    .limit(50);

  if (error) {
    handleSupabaseError('listUserProjects', error);
  }

  return ((data || []) as RawProjectRow[]).map(mapSummaryRow);
}

export async function getUserProjectById(
  ownerUid: string,
  projectId: string
): Promise<StudioProjectFullRecord | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('studio_projects')
    .select(
      'id, title, aspect_ratio, item_count, duration_sec, project_json, created_at, updated_at'
    )
    .eq('owner_uid', ownerUid)
    .eq('id', projectId)
    .maybeSingle();

  if (error) {
    handleSupabaseError('getUserProjectById', error);
  }

  if (!data) return null;
  return mapFullRow(data as RawProjectRow);
}

export async function getLatestUserProject(
  ownerUid: string,
  preferredProjectId?: string | null
): Promise<StudioProjectFullRecord | null> {
  if (preferredProjectId) {
    const preferred = await getUserProjectById(ownerUid, preferredProjectId);
    if (preferred) return preferred;
  }

  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('studio_projects')
    .select(
      'id, title, aspect_ratio, item_count, duration_sec, project_json, created_at, updated_at'
    )
    .eq('owner_uid', ownerUid)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    handleSupabaseError('getLatestUserProject', error);
  }

  if (!data) return null;
  return mapFullRow(data as RawProjectRow);
}

export async function createUserProject(input: {
  ownerUid: string;
  title: string;
  aspectRatio: string;
  itemCount: number;
  durationSec: number;
  projectJson: unknown;
}): Promise<StudioProjectFullRecord> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('studio_projects')
    .insert({
      owner_uid: input.ownerUid,
      title: input.title,
      aspect_ratio: input.aspectRatio,
      item_count: input.itemCount,
      duration_sec: input.durationSec,
      project_json: input.projectJson,
    })
    .select(
      'id, title, aspect_ratio, item_count, duration_sec, project_json, created_at, updated_at'
    )
    .single();

  if (error || !data) {
    handleSupabaseError('createUserProject', error);
  }

  return mapFullRow(data as RawProjectRow);
}

export async function updateUserProject(
  ownerUid: string,
  projectId: string,
  input: {
    title: string;
    aspectRatio: string;
    itemCount: number;
    durationSec: number;
    projectJson: unknown;
  }
): Promise<StudioProjectFullRecord | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('studio_projects')
    .update({
      title: input.title,
      aspect_ratio: input.aspectRatio,
      item_count: input.itemCount,
      duration_sec: input.durationSec,
      project_json: input.projectJson,
    })
    .eq('owner_uid', ownerUid)
    .eq('id', projectId)
    .select(
      'id, title, aspect_ratio, item_count, duration_sec, project_json, created_at, updated_at'
    )
    .maybeSingle();

  if (error) {
    handleSupabaseError('updateUserProject', error);
  }

  if (!data) return null;
  return mapFullRow(data as RawProjectRow);
}

export async function deleteUserProject(
  ownerUid: string,
  projectId: string
): Promise<{ id: string } | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from('studio_projects')
    .delete()
    .eq('owner_uid', ownerUid)
    .eq('id', projectId)
    .select('id')
    .maybeSingle();

  if (error) {
    handleSupabaseError('deleteUserProject', error);
  }

  if (!data) return null;
  return { id: String(data.id) };
}
