export type ReportStatus = 'Pending' | 'Proses' | 'Selesai' | 'Eskalasi';

export interface Instansi {
  id: number;
  kode: string;
  nama: string;
  kategori?: string;
  kode_instansi?: string;
  nama_instansi?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'admin_instansi' | 'pelapor';
  instansi?: Instansi | null;
}

export interface ProofCompletion {
  id: number;
  file_url: string;
  file_type: string;
  keterangan: string;
  uploaded_at: string;
}

export interface Rating {
  id: number;
  rating: number;
  review: string | null;
  created_at: string;
}

export interface EscalationLog {
  id: number;
  status_awal: string;
  status_baru: string;
  alasan: string;
  escalated_at: string;
}

export interface Laporan {
  id: number;
  nomor_tiket: string;
  judul: string;
  deskripsi: string;
  kategori: string;
  latitude: number;
  longitude: number;
  status: ReportStatus;
  is_private: boolean;
  created_at: string;
  updated_at: string;
  pelapor?: {
    nama: string;
    email?: string | null;
  };
  instansi?: Instansi | null;
  proof_completion?: ProofCompletion | null;
  rating?: Rating | null;
  escalation_logs?: EscalationLog[];
}

export interface AggregateStats {
  total_laporan: number;
  pending: number;
  proses: number;
  selesai: number;
  eskalasi: number;
  sla_compliance_rate: number;
  avg_rating: number;
  kategori_distribution: Record<string, number>;
  top_agencies: Array<{
    id: number;
    nama: string;
    kode: string;
    total: number;
    selesai: number;
    rate: number;
  }>;
}
