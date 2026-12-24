export interface SchemaTableBlueprint {
  name: string;
  domain: string;
  purpose: string;
  keyColumns: string;
}

/**
 * Planned Supabase (PostgreSQL) relational blueprint for full production ingestion.
 * Supports many-to-many / 1:0 interlinear alignments and row-level security for user data.
 */
export const SUPABASE_SCHEMA_BLUEPRINT: SchemaTableBlueprint[] = [
  {
    name: 'profiles',
    domain: 'Identity',
    purpose: 'User accounts, age-experience profile (children/teenagers/adults), and parental consent flags.',
    keyColumns: 'id (uuid PK) · experience_profile · safe_story_filter · parent_user_id',
  },
  {
    name: 'translations & books',
    domain: 'Canon',
    purpose: 'Licensed & public-domain Bible translations with the 66-book canonical catalog.',
    keyColumns: 'translation_id · license_status · book_id · testament · division · chapter_count',
  },
  {
    name: 'verses & verse_tokens',
    domain: 'Scripture Text',
    purpose: 'Individual translated verses broken into ordered tokens for precise alignment.',
    keyColumns: 'verse_id · translation_id · chapter · verse · token_index · surface_text',
  },
  {
    name: 'original_words & lexicons',
    domain: 'Scholarly Core',
    purpose: 'Hebrew, Aramaic, and Greek words linked to Strong’s / BDB / LSJ-style lexical entries.',
    keyColumns: 'word_id · language · script_text · lemma · morphology · strongs_id',
  },
  {
    name: 'interlinear_alignments',
    domain: 'Scholarly Core',
    purpose: 'Junction table allowing 1:1, 1:many, many:1, and 1:0 (untranslated) mappings.',
    keyColumns: 'alignment_id · alignment_type · original_word_ids[] · translation_token_ids[]',
  },
  {
    name: 'manuscript_variants & cross_refs',
    domain: 'Apparatus',
    purpose: 'Manuscript witness sigla, textual notes, and typed cross-reference edges.',
    keyColumns: 'variant_id · verse_id · witness_sigla · source_verse_id · target_verse_id',
  },
  {
    name: 'highlights / bookmarks / notes / prayers',
    domain: 'Personal Study',
    purpose: 'RLS-protected user annotations synced across devices and offline queues.',
    keyColumns: 'id · user_id (RLS) · verse_id · color · content · updated_at',
  },
  {
    name: 'reading_plans / quizzes / progress',
    domain: 'Growth & Learning',
    purpose: 'Curated plans, age-scoped knowledge checks, and streak/completion history.',
    keyColumns: 'plan_id · day_number · user_id · completed_at · quiz_attempt_id',
  },
];
