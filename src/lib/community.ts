import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import {
  IMAGE_TYPES,
  MAX_AUDIO_BYTES,
  MAX_AUDIO_SECONDS,
  MAX_IMAGE_BYTES,
  type AccessPolicy,
  type JoinPolicy,
  type MemberRole,
} from "@/services/community/community.service";

/** Opciones que se ofrecen al crear o editar un grupo. */
export const JOIN_POLICIES: {
  value: JoinPolicy;
  label: string;
  description: string;
}[] = [
  {
    value: "open",
    label: "Abierto",
    description: "Cualquiera con cuenta en la app entra al instante.",
  },
  {
    value: "approval",
    label: "Con aprobación",
    description: "Envían una solicitud y tu equipo la acepta o la rechaza.",
  },
];

export const ACCESS_POLICIES: { value: AccessPolicy; label: string }[] = [
  { value: "admins", label: "Solo administradores" },
  { value: "moderators", label: "Administradores y moderadores" },
  { value: "members", label: "Todos los miembros" },
];

export const MEMBER_ROLES: Record<MemberRole, string> = {
  admin: "Administrador",
  moderator: "Moderador",
  member: "Miembro",
};

export const joinPolicyLabel = (policy: JoinPolicy) =>
  JOIN_POLICIES.find((option) => option.value === policy)?.label ??
  "Por invitación";

export const timeAgo = (date: string | null) =>
  date
    ? formatDistanceToNow(new Date(date), { addSuffix: true, locale: es })
    : "";

/** Motivo por el que una foto no se puede subir, o null si es válida. */
export function imageError(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type))
    return `"${file.name}" no es una foto JPG, PNG o WebP.`;
  if (file.size > MAX_IMAGE_BYTES) return `"${file.name}" pesa más de 10 MB.`;
  return null;
}

/** Cada navegador nombra distinto el mismo formato; el backend recibe solo estos dos. */
const AUDIO_TYPES: Record<string, string> = {
  m4a: "audio/mp4",
  mp3: "audio/mpeg",
};

const readDuration = (file: File) =>
  new Promise<number>((resolve, reject) => {
    const audio = new Audio();
    const url = URL.createObjectURL(file);
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(audio.duration);
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable_audio"));
    };
    audio.src = url;
  });

/** Revisa un audio y lo deja listo para subir. Si no sirve, devuelve el motivo. */
export async function prepareAudio(
  file: File,
): Promise<{ file: File; durationSeconds: number } | { error: string }> {
  const type = AUDIO_TYPES[file.name.split(".").pop()?.toLowerCase() ?? ""];
  if (!type) return { error: `"${file.name}" no es un audio M4A o MP3.` };
  if (file.size > MAX_AUDIO_BYTES)
    return { error: `"${file.name}" pesa más de 25 MB.` };

  try {
    const duration = await readDuration(file);
    if (!Number.isFinite(duration)) throw new Error("unknown_duration");
    if (Math.round(duration) > MAX_AUDIO_SECONDS)
      return { error: "El audio puede durar hasta 10 minutos." };

    return {
      file: new File([file], file.name, { type }),
      durationSeconds: Math.max(1, Math.round(duration)),
    };
  } catch {
    return { error: `No se pudo leer "${file.name}".` };
  }
}

/** Mensaje del backend si está pensado para el usuario; si no, el texto indicado. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error || typeof error !== "object" || error === null)
    return fallback;

  const { message, exception } = error as {
    message?: string;
    exception?: string;
  };
  const isHttpError = !exception || exception.endsWith("HttpException");

  const isTechnical = /^(Server Error|No query results|This action)/.test(
    message ?? "",
  );

  return message && isHttpError && !isTechnical ? message : fallback;
}
