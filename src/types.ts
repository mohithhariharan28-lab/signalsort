export type ActionType = 'notify' | 'digest' | 'mute';

export type MessageType =
  | 'personal'
  | 'urgent'
  | 'event'
  | 'payment'
  | 'business_update'
  | 'promotion'
  | 'greeting'
  | 'forward'
  | 'spam'
  | 'scam'
  | 'unknown';

export type AttachmentType = 'none' | 'image' | 'audio';

export interface Attachment {
  type: AttachmentType;
  url?: string;
  description?: string;
  base64?: string;
  mimeType?: string;
}

export interface SenderInfo {
  id: string;
  name: string;
  phone?: string;
  avatar?: string;
  isContact: boolean;
}

export interface GroupInfo {
  id: string;
  name: string;
  groupType: 'family' | 'work' | 'community' | 'announcements' | 'social';
  memberCount: number;
  userRole: 'admin' | 'member';
  isMutedByReceiver: boolean;
}

export interface BusinessInfo {
  id: string;
  name: string;
  verificationStatus: 'verified_green_badge' | 'unverified' | 'suspicious';
  accountAgeDays: number;
  domain: string;
  reportCountTotal: number;
}

export interface UserHistoryWithSender {
  pastOrdersCount: number;
  optedIn: boolean;
  optedOut: boolean;
  pastReportsByThisUser: number;
}

export interface EvidenceMessage {
  message_id: string;
  timestamp: string;
  sender_name: string;
  message_type: MessageType;
  text_snippet: string;
  receiver_reaction: 'opened' | 'replied' | 'dismissed' | 'muted' | 'reported';
}

export interface ReceiverProfile {
  user_id: string;
  name: string;
  quietHoursActive: boolean;
  quietHoursRange: string; // e.g. "22:00 - 07:00"
  currentTime: string; // e.g. "23:15"
  engagementNotes?: string;
}

export interface IncomingMessagePayload {
  message_id: string;
  timestamp: string;
  sender: SenderInfo;
  group?: GroupInfo;
  business?: BusinessInfo;
  text: string;
  attachment?: Attachment;
  userHistoryWithSender?: UserHistoryWithSender;
  historicalEvidencePool: EvidenceMessage[];
  receiverProfile: ReceiverProfile;
  forwarded_count: number;
  containsDirectMention: boolean;
}

export interface StepTrace {
  step1_safety: {
    passed: boolean;
    flagged: boolean;
    notes: string;
  };
  step2_personalization: {
    engagementTrend: 'high_interest' | 'neutral' | 'ignored_history' | 'quiet_hours_active';
    appliedOverrides: string[];
  };
  step3_verdict: {
    final_action: ActionType;
    final_type: MessageType;
    confidence_rationale: string;
  };
}

export interface SignalSortDecision {
  message_id: string;
  action: ActionType;
  message_type: MessageType;
  reason: string;
  confidence: number;
  evidence_message_ids: string;
  step_trace?: StepTrace;
}
