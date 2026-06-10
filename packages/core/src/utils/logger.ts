import pino from 'pino';

export const createLogger = (level: string = 'info') => {
  return pino({
    level,
  });
};

export const logger = createLogger('info');
