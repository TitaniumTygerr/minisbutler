import type { ColumnType, Generated } from "kysely";

export interface UsersTable {
  discord_id: string;
  username: string;
  display_name: string | null;
  avatar: string | null;
  role: ColumnType<string, string | undefined, string>;
  created_at: ColumnType<Date, Date | undefined, never>;
  last_login_at: Date | null;
}

export interface EventsTable {
  id: Generated<number>;
  kind: string;
  machine: string | null;
  subject: string;
  payload: string;
  created_at: Date;
}

interface MetricSamplesTable {
  machine: string;
  subject: string;
  metric: string;
  recorded_at: Date;
  value: number;
}

interface MetricRollupsTable {
  machine: string;
  subject: string;
  metric: string;
  bucket_start: Date;
  avg_value: number;
  min_value: number;
  max_value: number;
  samples: number;
}

interface VpnPeersTable {
  machine: string;
  public_key: string;
  last_handshake_at: Date;
}

export interface Database {
  users: UsersTable;
  events: EventsTable;
  metric_samples: MetricSamplesTable;
  metric_rollups: MetricRollupsTable;
  vpn_peers: VpnPeersTable;
}
