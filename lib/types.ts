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
  open_at: string;
  gift_slug: string | null;
  gift_opened_at: string | null;
  proof_path: string | null;
  cancel_reason: string | null;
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
