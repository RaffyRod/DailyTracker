import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { clearAlertSoundRecord, getAlertSound, saveAlertSound } from '@/db/repo';
import { AlertSoundRecord } from '@/db/types';

const MAX_BYTES = 20 * 1024 * 1024;
const AUDIO_EXTENSIONS = new Set([
  '.mp3',
  '.wav',
  '.m4a',
  '.aac',
  '.ogg',
  '.oga',
  '.flac',
  '.opus',
  '.webm',
  '.caf',
  '.aiff',
  '.aif',
  '.wma'
]);

const objectUrls = new Map<string, string>();
let activePlayer: AudioPlayer | null = null;

export type AlertSoundPickStatus = 'saved' | 'canceled' | 'invalid' | 'tooLarge' | 'failed';

export type AlertSoundPickResult =
  { status: 'saved'; name: string; uri: string } | { status: Exclude<AlertSoundPickStatus, 'saved'> };

/** Returns the file extension, including the leading dot. */
export function audioExtension(name: string): string {
  const index = name.lastIndexOf('.');
  return index >= 0 ? name.slice(index).toLowerCase() : '';
}

/** Accepts common audio MIME types and file extensions such as MP3 or WAV. */
export function isAudioFile(name: string, mime?: string | null): boolean {
  if (mime?.toLowerCase().startsWith('audio/')) return true;
  return AUDIO_EXTENSIONS.has(audioExtension(name));
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(payload: string): Uint8Array {
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function revokeObjectUrl(userId: string): void {
  const current = objectUrls.get(userId);
  if (!current) return;
  URL.revokeObjectURL(current);
  objectUrls.delete(userId);
}

/** Builds a playable URI from a stored native file or a web audio payload. */
export function toPlayableUri(record: AlertSoundRecord): string | null {
  if (record.payload) {
    revokeObjectUrl(record.userId);
    const bytes = base64ToBytes(record.payload);
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const url = URL.createObjectURL(new Blob([copy.buffer], { type: record.mime || 'audio/mpeg' }));
    objectUrls.set(record.userId, url);
    return url;
  }
  return record.uri;
}

/** Loads the saved alert sound for a user and returns its display name and playable URI. */
export async function loadAlertSound(userId: string): Promise<{ name: string; uri: string } | null> {
  const record = await getAlertSound(userId);
  if (!record) return null;
  const uri = toPlayableUri(record);
  if (!uri) return null;
  return { name: record.name, uri };
}

async function readWebPayload(asset: DocumentPicker.DocumentPickerAsset): Promise<string> {
  if (asset.file) return bytesToBase64(new Uint8Array(await asset.file.arrayBuffer()));
  if (asset.base64) return asset.base64.includes(',') ? asset.base64.split(',')[1] : asset.base64;
  const response = await fetch(asset.uri);
  return bytesToBase64(new Uint8Array(await response.arrayBuffer()));
}

async function copyNativeSound(userId: string, sourceUri: string, name: string): Promise<string> {
  const folder = new Directory(Paths.document, 'alert-sounds');
  folder.create({ intermediates: true, idempotent: true });
  const extension = audioExtension(name) || '.mp3';
  const destination = new File(folder, `${userId}${extension}`);
  if (destination.exists) destination.delete();
  await new File(sourceUri).copy(destination, { overwrite: true });
  return destination.uri;
}

/** Opens the file picker and stores the chosen alert sound for this user. */
export async function pickAndStoreAlertSound(userId: string): Promise<AlertSoundPickResult> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['audio/*', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/flac', 'audio/webm'],
    copyToCacheDirectory: true,
    multiple: false,
    base64: Platform.OS === 'web'
  });
  if (picked.canceled || !picked.assets?.[0]) return { status: 'canceled' };

  const asset = picked.assets[0];
  if (!isAudioFile(asset.name, asset.mimeType)) return { status: 'invalid' };
  if ((asset.size ?? 0) > MAX_BYTES) return { status: 'tooLarge' };

  try {
    if (Platform.OS === 'web') {
      const payload = await readWebPayload(asset);
      const bytes = Math.ceil((payload.length * 3) / 4);
      if (bytes > MAX_BYTES) return { status: 'tooLarge' };
      const record: AlertSoundRecord = {
        userId,
        name: asset.name,
        mime: asset.mimeType || 'audio/mpeg',
        uri: null,
        payload
      };
      await saveAlertSound(record);
      const uri = toPlayableUri(record);
      if (!uri) return { status: 'failed' };
      return { status: 'saved', name: asset.name, uri };
    }

    const uri = await copyNativeSound(userId, asset.uri, asset.name);
    await saveAlertSound({
      userId,
      name: asset.name,
      mime: asset.mimeType || 'audio/mpeg',
      uri,
      payload: null
    });
    return { status: 'saved', name: asset.name, uri };
  } catch {
    return { status: 'failed' };
  }
}

/** Removes the saved alert sound for this user. */
export async function removeAlertSound(userId: string): Promise<void> {
  const record = await getAlertSound(userId);
  revokeObjectUrl(userId);
  if (record?.uri && Platform.OS !== 'web') {
    const file = new File(record.uri);
    if (file.exists) file.delete();
  }
  await clearAlertSoundRecord(userId);
}

/** Stops and releases the current alert player. */
export function stopAlertSound(): void {
  if (!activePlayer) return;
  activePlayer.pause();
  activePlayer.release();
  activePlayer = null;
}

/** Plays an alert sound. Looping keeps a short clip going until the alert is dismissed. */
export async function startAlertSound(uri: string, loop: boolean): Promise<boolean> {
  stopAlertSound();
  try {
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false });
    activePlayer = createAudioPlayer({ uri });
    activePlayer.loop = loop;
    activePlayer.play();
    return true;
  } catch {
    stopAlertSound();
    return false;
  }
}
