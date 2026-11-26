import { apiRequest, jsonPost } from "@/src/services/api/client";

export type OrganizationHint = { subdomain: string };
export type AuthTokens = { access: string; refresh: string };
export type FoundOrganization = {
  success: true;
  organization: { organization_id: number; name: string; subdomain: string; domain: string; logo: string; status: string };
  authentication: { email_password: boolean; google_sso: boolean; microsoft_sso: boolean };
  next_step: string;
};
export type AuthIdentity = {
  user: { user_id: number; email: string; first_name: string; last_name: string };
  organization: { organization_id: number; name: string; subdomain: string; status: string };
  membership: { membership_id: number; membership_status: string; membership_type: string; is_primary_admin: boolean; unit_id: number | null };
  access: { roles: string[]; permissions: string[]; unit_scope: number[]; audience_scope: number[]; has_org_wide_role: boolean };
  onboarding: { status: string; current_step: string; launched: boolean };
  redirect_target: string;
};
export type AuthenticatedMember = AuthIdentity & { message: string; tokens: AuthTokens };

const endpoint = "/api/member/auth";

export const memberAuth = {
  findOrganization: (subdomain: string) => jsonPost<FoundOrganization>(`${endpoint}/find-organization/`, { subdomain }),
  forgotPassword: (email: string, organization_hint: OrganizationHint) =>
    jsonPost<{ message: string }>(`${endpoint}/forgot-password/`, { email, organization_hint }),
  login: (organization_identifier: string, login_identifier: string, password: string, remember = false) =>
    jsonPost<AuthenticatedMember>(`${endpoint}/login/`, { organization_identifier, login_identifier, password, remember }),
  logout: (accessToken: string, refreshToken: string) => jsonPost<{ message: string }>(`${endpoint}/logout/`, { refresh: refreshToken }, accessToken),
  me: (accessToken: string) => apiRequest<AuthenticatedMember>(`${endpoint}/me/`, { headers: { Authorization: `Bearer ${accessToken}` } }),
  refresh: (refresh: string) => jsonPost<AuthTokens>(`${endpoint}/refresh/`, { refresh }),
  register: (token: string, password?: string, password_confirm?: string) =>
    jsonPost<{ message: string }>(`${endpoint}/register/`, { token, password, password_confirm }),
  resetPassword: (organization_hint: OrganizationHint, uid: string, token: string, new_password: string) =>
    jsonPost<{ message: string }>(`${endpoint}/reset-password/`, { organization_hint, uid, token, new_password }),
  changePassword: (accessToken: string, current_password: string, new_password: string, new_password_confirm: string) =>
    jsonPost<{ message: string }>("/api/member/profile/change-password/", { current_password, new_password, new_password_confirm }, accessToken),
};
