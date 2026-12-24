import type { OrderStatus, PackageId } from './brand';

export type Order = {
  id: string;
  code: string;
  status: OrderStatus;
  package_id: PackageId;
  amount: number;
  recipient_name: string;
  buyer_name: string;
  buyer_phone: string;
  message: string;
  song_id: string;
  song_audio_path: string | null;
  song_upload_title: string | null;
  open_at: string;
  gift_slug: string | null;
  gift_opened_at: string | null;
  proof_path: string | null;
  cancel_reason: string | null;
  gift_demo?: boolean;
  gift_mode?: 'generated' | 'custom';
  buyer_ip: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  delivered_at: string | null;
};

export type OrderPhoto = {
  id: string;
  order_id: string;
  storage_path: string;
  position: number;
};

export const ORDER_COLS =
  'id, code, status, package_id, amount, recipient_name, buyer_name, buyer_phone, message, song_id, song_audio_path, song_upload_title, open_at, gift_slug, gift_opened_at, gift_open_count, proof_path, admin_notes, created_at, updated_at, paid_at, delivered_at, cancel_reason, buyer_ip, gift_mode, custom_entry, gift_demo';
