import type { StreamEvent } from '@roamind/shared';
import type { Response } from 'express';
import { ASSISTANT_FAILED_MESSAGE } from './conversations.constants.js';

const SSE_STATUS_OK = 200;
const SSE_CONTENT_TYPE = 'text/event-stream';
const SSE_CACHE_CONTROL = 'no-cache, no-transform';
const SSE_CONNECTION = 'keep-alive';
const SSE_ACCEL_BUFFERING = 'no';
const SSE_DATA_PREFIX = 'data: ';
const SSE_FRAME_SUFFIX = '\n\n';

type FlushableResponse = Response & { flush?: () => void };

export function requestSignal(response: Response): AbortSignal {
  const controller = new AbortController();
  response.on('close', () => {
    if (!response.writableFinished) {
      controller.abort();
    }
  });
  return controller.signal;
}

export async function writeEvents(
  response: Response,
  events: AsyncIterable<StreamEvent>,
): Promise<void> {
  let started = false;

  try {
    for await (const event of events) {
      if (!started) {
        beginSse(response);
        started = true;
      }
      writeEvent(response, event);
    }
  } catch (error) {
    if (!started) {
      throw error;
    }
    writeEvent(response, { type: 'error', message: ASSISTANT_FAILED_MESSAGE });
  } finally {
    if (started) {
      response.end();
    }
  }
}

function beginSse(response: Response): void {
  response.status(SSE_STATUS_OK);
  response.setHeader('Content-Type', SSE_CONTENT_TYPE);
  response.setHeader('Cache-Control', SSE_CACHE_CONTROL);
  response.setHeader('Connection', SSE_CONNECTION);
  response.setHeader('X-Accel-Buffering', SSE_ACCEL_BUFFERING);
  response.flushHeaders();
}

function writeEvent(response: Response, event: StreamEvent): void {
  response.write(`${SSE_DATA_PREFIX}${JSON.stringify(event)}${SSE_FRAME_SUFFIX}`);
  (response as FlushableResponse).flush?.();
}
