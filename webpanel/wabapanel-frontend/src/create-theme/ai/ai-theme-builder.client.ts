import api from '../../lib/api';
import type {
  AiChatResponse,
  AiGenerateResponse,
  AiSiteProfile,
  AiThemeChatMessage,
} from './ai-theme-builder.types';

export async function aiThemeChat(
  messages: AiThemeChatMessage[],
  profile: AiSiteProfile
): Promise<AiChatResponse> {
  const res = await api.post('/ai-theme/chat', { messages, profile }, { timeout: 90000 });
  const data = res.data?.data ?? {};
  return {
    reply: String(data.reply ?? ''),
    profilePatch: data.profilePatch && typeof data.profilePatch === 'object' ? data.profilePatch : {},
    done: data.done === true,
    ai: data.ai === true,
  };
}

export async function aiThemePrompt(
  messages: AiThemeChatMessage[],
  profile: AiSiteProfile,
  apps: string[] = []
): Promise<{ prompt: string; ai: boolean }> {
  const res = await api.post('/ai-theme/prompt', { messages, profile, apps }, { timeout: 90000 });
  const data = res.data?.data ?? {};
  return { prompt: String(data.prompt ?? ''), ai: data.ai === true };
}

export async function aiThemeGenerate(payload: {
  messages: AiThemeChatMessage[];
  profile: AiSiteProfile;
  apps: string[];
  prompt?: string;
  palette?: string[];
}): Promise<AiGenerateResponse> {
  const res = await api.post('/ai-theme/generate', payload, { timeout: 900000 });
  const data = res.data?.data ?? {};
  return {
    blueprint: data.blueprint,
    ai: data.ai === true,
    sectionsMissingHtml:
      typeof data.sectionsMissingHtml === 'number' ? data.sectionsMissingHtml : 0,
  };
}

export async function aiThemeRefine(payload: {
  blueprint: unknown;
  request: string;
  profile?: AiSiteProfile;
}): Promise<{ blueprint: unknown; ai: boolean; changed: string[]; note: string }> {
  const res = await api.post('/ai-theme/refine', payload, { timeout: 900000 });
  const data = res.data?.data ?? {};
  return {
    blueprint: data.blueprint,
    ai: data.ai === true,
    changed: Array.isArray(data.changed) ? data.changed.map(String) : [],
    note: String(data.note ?? ''),
  };
}
