import {
  Account,
  AppwriteException,
  Channel,
  Client,
  ID,
  Query,
  Realtime,
  Storage,
  type Models,
  type RealtimeSubscription,
} from 'appwrite';
import type { WarehouseData, WarehouseSettings } from '../types';

export const DEFAULT_APPWRITE_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
export const DEFAULT_APPWRITE_PROJECT_ID = '6a7a00980020099b4244';
export const DEFAULT_APPWRITE_BUCKET_ID = '6a7a01e90023f3e33aa6';
const STATE_FILE_NAME = 'adapthealth-warehouse-state-v4.json';
const STATE_SCHEMA = 'adapthealth.warehouse.v4';

const viteEnvironment = import.meta.env;

export interface AppwriteWarehouseConfig {
  endpoint: string;
  projectId: string;
  bucketId: string;
}

export interface CloudIdentity {
  id: string;
  name: string;
  email: string;
  anonymous: boolean;
}

export interface CloudSnapshot {
  fileId: string;
  savedAt: string;
  writerId: string;
  data: WarehouseData;
}

interface StoredEnvelope {
  schema: typeof STATE_SCHEMA;
  savedAt: string;
  writerId: string;
  data: WarehouseData;
}

export function resolveAppwriteConfig(settings?: Partial<WarehouseSettings>): AppwriteWarehouseConfig {
  return {
    endpoint: settings?.appwriteEndpoint.trim()
      || viteEnvironment.VITE_APPWRITE_ENDPOINT?.trim()
      || DEFAULT_APPWRITE_ENDPOINT,
    projectId: settings?.appwriteProjectId.trim()
      || viteEnvironment.VITE_APPWRITE_PROJECT_ID?.trim()
      || DEFAULT_APPWRITE_PROJECT_ID,
    bucketId: settings?.appwriteBucketId?.trim()
      || viteEnvironment.VITE_APPWRITE_BUCKET_ID?.trim()
      || DEFAULT_APPWRITE_BUCKET_ID,
  };
}

function toIdentity(user: Models.User<Models.Preferences>): CloudIdentity {
  return {
    id: user.$id,
    name: user.name,
    email: user.email,
    anonymous: user.email.length === 0 && user.phone.length === 0,
  };
}

function isMissingSession(error: unknown): boolean {
  return error instanceof AppwriteException && (error.code === 401 || error.type === 'general_unauthorized_scope');
}

function isEnvelope(value: unknown): value is StoredEnvelope {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<StoredEnvelope>;
  return candidate.schema === STATE_SCHEMA
    && typeof candidate.savedAt === 'string'
    && typeof candidate.writerId === 'string'
    && candidate.data?.version === 4
    && Array.isArray(candidate.data.machines)
    && Array.isArray(candidate.data.activities);
}

export class AppwriteWarehouseCloud {
  readonly config: AppwriteWarehouseConfig;
  readonly client: Client;
  readonly account: Account;
  readonly storage: Storage;
  readonly realtime: Realtime;

  constructor(config: AppwriteWarehouseConfig) {
    this.config = config;
    this.client = new Client().setEndpoint(config.endpoint).setProject(config.projectId);
    this.account = new Account(this.client);
    this.storage = new Storage(this.client);
    this.realtime = new Realtime(this.client);
  }

  async ensureSession(): Promise<CloudIdentity> {
    try {
      return toIdentity(await this.account.get());
    } catch (error) {
      if (!isMissingSession(error)) throw error;
      await this.account.createAnonymousSession();
      return toIdentity(await this.account.get());
    }
  }

  async signIn(email: string, password: string): Promise<CloudIdentity> {
    try {
      await this.account.deleteSession({ sessionId: 'current' });
    } catch (error) {
      if (!isMissingSession(error)) throw error;
    }
    try {
      await this.account.createEmailPasswordSession({ email, password });
      return toIdentity(await this.account.get());
    } catch (error) {
      await this.ensureSession();
      throw error;
    }
  }

  async signOut(): Promise<void> {
    try {
      await this.account.deleteSession({ sessionId: 'current' });
    } catch (error) {
      if (!isMissingSession(error)) throw error;
    }
  }

  private async stateFiles(): Promise<Models.File[]> {
    const response = await this.storage.listFiles({
      bucketId: this.config.bucketId,
      queries: [Query.equal('name', STATE_FILE_NAME), Query.limit(25)],
      total: false,
    });
    return [...response.files].sort((left, right) => right.$createdAt.localeCompare(left.$createdAt));
  }

  private async readEnvelope(fileId: string): Promise<StoredEnvelope> {
    const url = new URL(`${this.config.endpoint}/storage/buckets/${encodeURIComponent(this.config.bucketId)}/files/${encodeURIComponent(fileId)}/view`);
    const response = await this.client.call('GET', url, {
      'X-Appwrite-Project': this.config.projectId,
      accept: 'application/json',
    });
    let value: unknown = response;
    if (!isEnvelope(value) && response && typeof response === 'object' && typeof (response as { message?: unknown }).message === 'string') {
      try {
        value = JSON.parse((response as { message: string }).message);
      } catch {
        // The schema error below gives the operator a useful, stable message.
      }
    }
    if (!isEnvelope(value)) throw new Error('The newest Appwrite warehouse snapshot has an unsupported schema.');
    return value;
  }

  async loadLatest(): Promise<CloudSnapshot | null> {
    const [latest] = await this.stateFiles();
    if (!latest) return null;
    const envelope = await this.readEnvelope(latest.$id);
    return { fileId: latest.$id, savedAt: envelope.savedAt, writerId: envelope.writerId, data: envelope.data };
  }

  async save(data: WarehouseData, writerId: string): Promise<CloudSnapshot> {
    const savedAt = new Date().toISOString();
    const envelope: StoredEnvelope = { schema: STATE_SCHEMA, savedAt, writerId, data };
    const file = new File([JSON.stringify(envelope)], STATE_FILE_NAME, { type: 'application/json' });
    const created = await this.storage.createFile({
      bucketId: this.config.bucketId,
      fileId: ID.unique(),
      file,
    });

    // Keep a small recovery window while preventing an unbounded stream of snapshots.
    const files = await this.stateFiles();
    await Promise.allSettled(files.slice(10).map((item) => this.storage.deleteFile({
      bucketId: this.config.bucketId,
      fileId: item.$id,
    })));
    return { fileId: created.$id, savedAt, writerId, data };
  }

  async subscribe(onChange: () => void): Promise<RealtimeSubscription> {
    return this.realtime.subscribe(Channel.files(), (event) => {
      const payload = event.payload as Partial<Models.File>;
      if (payload.bucketId === this.config.bucketId && payload.name === STATE_FILE_NAME) onChange();
    });
  }

  async disconnect(): Promise<void> {
    await this.realtime.disconnect();
  }
}

// Kept for existing image/file consumers. New warehouse persistence uses the
// dynamic adapter above so Settings changes do not require a rebuild.
const defaultClient = new Client()
  .setEndpoint(resolveAppwriteConfig().endpoint)
  .setProject(resolveAppwriteConfig().projectId);

export const account = new Account(defaultClient);
export const storage = new Storage(defaultClient);
export const bucketId = resolveAppwriteConfig().bucketId;
export { ID };
