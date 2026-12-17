export type CategoryType = 'all' | 'laptops' | 'redes' | 'monitores' | 'impresoras' | 'accesorios';

export type AIProviderType = 'gemini' | 'openai' | 'deepseek';

export interface AIProviderConfig {
  provider: AIProviderType;
  model: string;
  temperature: number;
  customInstructions?: string;
  systemPrompt?: string;
  openaiApiKey?: string;
  openaiBaseUrl?: string;
  deepseekApiKey?: string;
  deepseekBaseUrl?: string;
  geminiApiKey?: string;
}

export interface OdooConfig {
  url: string;
  db: string;
  uid: number;
  apiKey: string;
  connected?: boolean;
  lastSync?: string;
}

export interface EvolutionConfig {
  serverUrl: string;
  instance: string;
  apiKey: string;
  teamPhone: string;
  adminPhone: string;
  connected?: boolean;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  connected?: boolean;
  lastSync?: string;
  autoSync?: boolean;
}

export interface ProductItem {
  id: number;
  variantId?: number;
  name: string;
  list_price: number;
  virtual_available: number;
  vitrinaStock?: number;
  almacenStock?: number;
  recepcionStock?: number;
  odooCategory?: string;
  website_url?: string;
  description_sale?: string;
  category: 'laptop' | 'red' | 'monitor' | 'impresora' | 'accesorio';
  image_url?: string;
  website_published?: boolean;
  brand?: string;
  condition?: 'Nuevo' | 'Usado / Reacondicionado';
  conditionDetail?: string;
  specsSummary?: string;
  useCases?: string[];
}

export interface OdooCustomer {
  id: number;
  name: string;
  phone?: string;
  mobile?: string;
  email?: string;
  city?: string;
  street?: string;
  customer_rank?: number;
  sale_order_count?: number;
  total_invoiced?: number;
}

export interface CustomerLead {
  id: string;
  name: string;
  phone: string;
  lidJid?: string;
  odooPartnerId?: number;
  isOdooClient?: boolean;
  address?: string;
  zone: 'santo_domingo' | 'provincia' | 'desconocida';
  aiEnabled: boolean;
  totalSpent: number;
  ordersCount: number;
  detectedInterests: string[];
  objectionsRecorded: string[];
  notes?: string;
  createdAt: string;
  lastInteraction: string;
  profilePicUrl?: string;
}

export interface QuotedMessage {
  id?: string;
  text?: string;
  type?: string;
  author?: string;
  mediaUrl?: string;
  mediaBase64?: string;
  mediaMimeType?: string;
  aiAnalysis?: string;
  isStatusReply?: boolean;
}

export interface WhatsAppStatusItem {
  id: string;
  title: string;
  productName?: string;
  price?: number | string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  createdAt?: string;
}

export interface ChatMessage {
  id: string;
  evolutionMessageId?: string;
  clientId?: string;
  sender: 'customer' | 'assistant' | 'agent' | 'admin';
  type: 'text' | 'image' | 'audio' | 'video' | 'document' | 'location' | 'sticker';
  content: string;
  timestamp: string;
  quotedMessage?: QuotedMessage;
  mediaUrl?: string;
  mediaMimeType?: string;
  mediaDuration?: number;
  transcription?: string;
  aiAnalysis?: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  metadata?: {
    isReceipt?: boolean;
    receiptDetails?: {
      bank?: string;
      amount?: number;
      reference?: string;
      verified?: boolean;
    };
    detectedCategory?: string;
    fileName?: string;
  };
}

export interface ReceiptAuditSummary {
  bank?: string;
  amount?: number;
  expectedAmount?: number;
  dateStr?: string;
  reference?: string;
  destinationAccount?: string;
  matchesExpected: boolean;
  verdictLabel: string;
  alerts: string[];
  auditedAt: string;
}

export interface Conversation {
  sessionId: string;
  customerPhone: string;
  customerName: string;
  profilePicUrl?: string;
  messages: ChatMessage[];
  messagesLoaded?: boolean;
  aiEnabled: boolean;
  unreadCount: number;
  lastTimestamp: string;
  lastMessagePreview: string;
  lastMessageType?: 'text' | 'image' | 'audio' | 'video' | 'document' | 'location' | 'sticker';
  intentStatus: 'explorando' | 'interesado' | 'esperando_pago' | 'comprobante_enviado' | 'pedido_confirmado' | 'servicio_tecnico';
  detectedProducts: string[];
  zone?: 'santo_domingo' | 'provincia';
  odooPartnerId?: number;
  isOdooClient?: boolean;
  isLiveEvolution?: boolean;
  hotLead?: boolean;
  hotLeadReasons?: string[];
  hotLeadUpdatedAt?: string;
  receiptAudit?: ReceiptAuditSummary;
  pendingOrderId?: string;
}

export type OrderPaymentMethod = 'contra_entrega' | 'transferencia';
export type OrderStatus = 'pendiente' | 'comprobante_recibido' | 'aprobado' | 'en_camino' | 'entregado' | 'rechazado';

export interface SalesOrder {
  id: string;
  odooOrderId?: number;
  clientName: string;
  clientPhone: string;
  sessionId?: string;
  products: string;
  productId?: number;
  totalAmount: number;
  paymentMethod: OrderPaymentMethod;
  status: OrderStatus;
  address: string;
  deliveryNotes?: string;
  receiptImage?: string;
  receiptBank?: string;
  receiptRef?: string;
  receiptDate?: string;
  receiptDestination?: string;
  receiptAudit?: ReceiptAuditSummary;
  createdAt: string;
  updatedAt: string;
  adminNotes?: string;
}

export interface AILearnedInsight {
  id: string;
  category: string;
  triggerPhrase: string;
  winningPitch: string;
  counterObjection: string;
  successRate: number;
  occurrences: number;
  tags: string[];
  updatedAt: string;
}

export interface FollowUpReminder {
  id: string;
  sessionId: string;
  customerPhone: string;
  customerName: string;
  productInterest: string;
  scheduledDate: string;
  status: 'pendiente' | 'contactado' | 'cancelado';
  origin: 'automatico' | 'manual';
  notes?: string;
}

export type HolidayOverrideStatus = 'normal' | 'moved' | 'workday' | 'custom_holiday';

export interface HolidayOverride {
  id: string; // e.g. '2026-11-06' or 'custom-2026-11-10'
  name: string; // e.g. 'Día de la Constitución'
  originalDate: string; // 'YYYY-MM-DD'
  status: HolidayOverrideStatus;
  movedToDate?: string; // 'YYYY-MM-DD' when status === 'moved'
  note?: string;
  isCustom?: boolean;
  updatedAt?: string;
}

export interface AppConfig {
  globalAiActive: boolean;
  aiProvider?: AIProviderConfig;
  odoo: OdooConfig;
  evolution: EvolutionConfig;
  supabase?: SupabaseConfig;
  holidayOverrides?: HolidayOverride[];
  activeWhatsAppStatuses?: WhatsAppStatusItem[];
}

export type UserRole = 'super_admin' | 'dueno' | 'empleado';

export interface UserAccount {
  id: string;
  nombre: string;
  username: string;
  password?: string;
  whatsapp: string;
  role: UserRole;
  activo: boolean;
  createdBy?: string;
  createdAt: string;
  lastLogin?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: UserAccount | null;
  token?: string;
}

export type BotDecisionType =
  | 'sent'
  | 'blocked_duplicate_text'
  | 'blocked_duplicate_id'
  | 'blocked_cooldown'
  | 'blocked_in_flight'
  | 'blocked_already_answered'
  | 'blocked_group'
  | 'blocked_manual_pause'
  | 'error';

export interface BotAuditLogEntry {
  id: string;
  timestamp: string;
  timeRd: string;
  customerName: string;
  customerPhone: string;
  sessionId: string;
  triggerSource: string;
  incomingMessageId: string;
  incomingText: string;
  decision: BotDecisionType;
  reason: string;
  replyText?: string;
  evolutionMessageId?: string;
  durationMs: number;
}

export type ApiLogService = 'Backend' | 'Evolution API' | 'Odoo ERP' | 'AI Engine' | 'Supabase';

export type DiagnosticStage =
  | 'WEBHOOK_RECEIVED'
  | 'WEBHOOK_VALIDATED'
  | 'MESSAGE_NORMALIZED'
  | 'MESSAGE_PERSISTED'
  | 'QUEUE_CREATED'
  | 'LOCK_ACQUIRED'
  | 'MEDIA_DOWNLOADED'
  | 'MEDIA_TRANSCRIBED'
  | 'AI_REQUEST_STARTED'
  | 'AI_REQUEST_COMPLETED'
  | 'ODOO_REQUEST_STARTED'
  | 'ODOO_REQUEST_COMPLETED'
  | 'RESPONSE_VALIDATED'
  | 'WHATSAPP_SEND_STARTED'
  | 'WHATSAPP_SEND_COMPLETED'
  | 'MESSAGE_COMPLETED';

export type LogSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type QueueJobStatus =
  | 'RECEIVED'
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'RETRY'
  | 'DEAD_LETTER';

export interface QueueJobEntry {
  id: string;
  correlationId: string;
  messageId: string;
  conversationId: string;
  customer: string;
  customerPhone: string;
  instance: string;
  contentType: string;
  receivedAt: string;
  status: QueueJobStatus;
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: string;
  lastError?: string;
  errorCategory?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface ConversationLockEntry {
  conversationId: string;
  owner: string;
  acquiredAt: string;
  expiresAt: string;
}

export type ServiceHealthStatus = 'CONNECTED' | 'DISCONNECTED' | 'DEGRADED' | 'UNKNOWN';

export interface ServiceHealthProbe {
  service: 'Backend' | 'Supabase' | 'Evolution API' | 'OpenAI' | 'Odoo';
  status: ServiceHealthStatus;
  latencyMs: number;
  responseTimeMs?: number;
  lastCheckedAt: string;
  failureType?: 'NONE' | 'CONNECTION_ERROR' | 'AUTH_ERROR' | 'TIMEOUT' | 'RATE_LIMIT' | 'INVALID_CONFIG' | 'UPSTREAM_ERROR';
  details?: string;
  error?: string;
}

export interface SystemApiLog {
  id: string;
  timestamp: string;
  service: ApiLogService;
  action: string;
  method: string;
  url?: string;
  target?: string;
  statusCode?: number;
  success: boolean;
  durationMs: number;
  requestPreview?: string;
  responseSnippet?: string;
  error?: string;
  correlationId?: string;
  stage?: DiagnosticStage;
  severity?: LogSeverity;
  module?: string;
  customer?: string;
  conversationId?: string;
  messageId?: string;
  errorCategory?: string;
}

