import { supabase } from '../lib/supabase'
import type { Dim } from './math'
import type { Lang } from './content'

export type AhpLayout = { block_order: number[]; classes: Record<string, { pair: [Dim, Dim]; left: Dim }[]> }
export type AhpAnswerRow = { star_class: number; pair_i: Dim; pair_j: Dim; favours: 'i' | 'j' | 'equal'; intensity: number; round: number }
export type AhpState = {
  open: boolean
  layout: AhpLayout
  profile: { language: Lang; profile_saved: boolean; role: string | null; years_experience: number | null; own_class: number | null; fam_3: number | null; fam_4: number | null; fam_5: number | null } | null
  answers: AhpAnswerRow[]
  status: { star_class: number; cr_first: number; revised: boolean; flagged: string[] | null }[]
}

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(name, args)
  if (error) throw new Error(error.message)
  return data as T
}

export const ahpOpen = (token: string) => rpc<AhpState>('ahp_open', { p_token: token })
export const ahpConsent = (token: string, version: string, lang: Lang) => rpc<AhpState>('ahp_consent', { p_token: token, p_version: version, p_lang: lang })
export const ahpSetLanguage = (token: string, lang: Lang) => rpc<null>('ahp_set_language', { p_token: token, p_lang: lang })
export const ahpSaveProfile = (token: string, p: { role: string; years: number; ownClass: number | null; fam: [number, number, number] }) =>
  rpc<AhpState>('ahp_save_profile', { p_token: token, p_role: p.role, p_years: p.years, p_own_class: p.ownClass, p_fam3: p.fam[0], p_fam4: p.fam[1], p_fam5: p.fam[2] })
export const ahpSaveAnswer = (token: string, cls: number, a: { pair_i: Dim; pair_j: Dim; favours: string; intensity: number }, round: number) =>
  rpc<null>('ahp_save_answer', { p_token: token, p_class: cls, p_i: a.pair_i, p_j: a.pair_j, p_favours: a.favours, p_intensity: a.intensity, p_round: round })
export const ahpFinishClass = (token: string, cls: number, cr: number, flagged: string[] | null) =>
  rpc<AhpState & { due_revision: boolean }>('ahp_finish_class', { p_token: token, p_class: cls, p_cr: cr, p_flagged: flagged })

export const ahpLogDirectionNote = (token: string, cls: number, triad: string, pair: string, favours: string, intensity: number) =>
  rpc<null>('ahp_log_direction_note', { p_token: token, p_class: cls, p_triad: triad, p_pair: pair, p_favours: favours, p_intensity: intensity })

export type AhpLeadExpert = {
  serial: number; is_test: boolean; role: string | null; years: number | null; own_class: number | null
  status: { star_class: number; cr_first: number; revised: boolean; cr_final: number | null }[]
  answers: (AhpAnswerRow & { star_class: number })[]
}
export const ahpLeadOverview = () => rpc<AhpLeadExpert[]>('ahp_lead_overview', {})
