export enum LogLevel {
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

export const logger = {
  info: (message: string, meta: Record<string, unknown> = {}) => {
    console.info(formatMessage(LogLevel.INFO, message, meta));
  },
  warn: (message: string, meta: Record<string, unknown> = {}) => {
    console.warn(formatMessage(LogLevel.WARN, message, meta));
  },
  error: (message: string, meta: Record<string, unknown> = {}) => {
    console.error(formatMessage(LogLevel.ERROR, message, meta));
  },
};

function formatMessage(level: LogLevel, message: string, meta: Record<string, unknown>) {
  const stamp = new Date().toISOString();
  const metaString = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `[${stamp}] [${level.toUpperCase()}] ${message}${metaString}`;
}
