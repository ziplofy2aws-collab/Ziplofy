export type AiThemeChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

/** Accumulated "Site Profile" shown in the wizard's left panel (Wix-style). */
export type AiSiteProfile = {
  siteAbout?: string;
  businessName?: string;
  tagline?: string;
  siteType?: string;
  goal?: string;
  specialty?: string;
  audience?: string;
  tone?: string;
  industry?: string;
  goals?: string[];
  apps?: string[];
};

export type AiThemeBlueprintSection = {
  /** Element id from the create-theme registry when a match exists, else a descriptive slug. */
  id: string;
  /** Human label shown in the AI editor (e.g. "Our Services"). */
  label?: string;
  /** Semantic snake_case settings — editable via the inspector; mirrored in `html`. */
  settings: Record<string, string>;
  /** Repeatable block content (faq items, feature cards, slides). */
  items?: Record<string, string>[];
  /** Free-form, inline-styled markup rendered verbatim by the AI landing-page editor. */
  html?: string;
};

/** One site page — its own ordered section list (Wix-style multi-page). */
export type AiThemeBlueprintPage = {
  name: string;
  /** URL handle — 'home' renders at '/', others at /pages/:handle. */
  handle: string;
  sections: AiThemeBlueprintSection[];
};

export type AiThemeBlueprint = {
  themeName: string;
  themeDesc: string;
  businessName: string;
  tagline: string;
  industry: string;
  /** palette[0]=background, [1]=text, [2]=accent, [3],[4]=supporting. */
  palette: string[];
  typography: { heading: string; body: string };
  /** Working copy of the ACTIVE page's sections (kept in sync with pages[active]). */
  sections: AiThemeBlueprintSection[];
  /** Multi-page site. Absent on legacy single-page blueprints — normalized to [{Home}] on load. */
  pages?: AiThemeBlueprintPage[];
};

export type AiChatResponse = {
  reply: string;
  profilePatch: Partial<AiSiteProfile>;
  done: boolean;
  ai: boolean;
};

export type AiGenerateResponse = {
  blueprint: AiThemeBlueprint;
  ai: boolean;
  /** Sections the model failed to emit markup for — placeholders need a retry. */
  sectionsMissingHtml?: number;
};

/** Inputs used for a generation run — returned so callers can refine/regenerate. */
export type AiThemeGenInputs = {
  messages: AiThemeChatMessage[];
  profile: AiSiteProfile;
  prompt: string;
  apps: string[];
  /** User-picked palette [bg, text, accent, soft, deep] — honored exactly. */
  palette?: string[];
  /** Lead Gen Forms entry the user picked to render as the site's form section. */
  leadForm?: { id: string; name: string; fields?: { label?: string }[] };
};

/** App-checkbox option on the recommendations step — maps to editor sections. */
export type AiAppOption = {
  id: string;
  label: string;
  description: string;
  /** Registry element ids this app pulls into the theme. */
  sectionIds: string[];
};
