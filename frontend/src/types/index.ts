export interface User {
  id: string;
  email: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  webhooks_count: number;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface Webhook {
  id: string;
  name: string;
  description: string;
  secret: string;
  status: 'active' | 'inactive';
  webhook_url: string;
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  created_at: string;
  updated_at: string;
}

export interface WebhookLog {
  id: string;
  webhook: string;
  headers: Record<string, string>;
  payload: string;
  payload_json: Record<string, unknown> | null;
  signature_valid: boolean;
  signature_header: string;
  method: string;
  ip_address: string;
  content_type: string;
  user_agent: string;
  response_status: number;
  processing_time_ms: number | null;
  payload_preview: string;
  created_at: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    status_code: number;
    detail: unknown;
  };
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
