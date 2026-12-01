import { streamEventSchema, type StreamEvent } from '@roamind/shared';
import {
  CARRIAGE_RETURN,
  INVALID_STREAM_EVENT_MESSAGE,
  SSE_DATA_PREFIX,
  SSE_FRAME_SEPARATOR,
  SSE_LINE_SEPARATOR,
} from './constants.js';

export async function* readServerSentEvents(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<StreamEvent> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const result = await reader.read();
      buffer += result.done ? decoder.decode() : decoder.decode(result.value, { stream: true });
      const drained = takeEvents(buffer);
      buffer = drained.rest;
      for (const event of drained.events) {
        yield event;
      }
      if (result.done) {
        return;
      }
    }
  } finally {
    await reader.cancel();
  }
}

function takeEvents(buffer: string): { events: StreamEvent[]; rest: string } {
  const events: StreamEvent[] = [];
  let rest = buffer;
  let separatorAt = rest.indexOf(SSE_FRAME_SEPARATOR);

  while (separatorAt !== -1) {
    const frame = rest.slice(0, separatorAt);
    rest = rest.slice(separatorAt + SSE_FRAME_SEPARATOR.length);
    const event = parseFrame(frame);
    if (event) {
      events.push(event);
    }
    separatorAt = rest.indexOf(SSE_FRAME_SEPARATOR);
  }

  return { events, rest };
}

function parseFrame(frame: string): StreamEvent | null {
  const data = dataPayload(frame);
  if (data.length === 0) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = parseJson(data);
  } catch {
    throw new Error(INVALID_STREAM_EVENT_MESSAGE);
  }

  const result = streamEventSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(INVALID_STREAM_EVENT_MESSAGE);
  }

  return result.data;
}

function dataPayload(frame: string): string {
  const payloads: string[] = [];

  for (const line of frame.split(SSE_LINE_SEPARATOR)) {
    const normalized = line.endsWith(CARRIAGE_RETURN) ? line.slice(0, -1) : line;
    if (normalized.startsWith(SSE_DATA_PREFIX)) {
      payloads.push(normalized.slice(SSE_DATA_PREFIX.length));
    }
  }

  return payloads.join(SSE_LINE_SEPARATOR);
}

function parseJson(data: string): unknown {
  return JSON.parse(data) as unknown;
}
