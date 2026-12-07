// Tiny console logger. Every line carries an ISO timestamp so the terminal
// output can be used as evidence of what the server (and its tools) did.

const stamp = () => new Date().toISOString();

function toJson(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Collapse whitespace and cut long text so one log entry stays on one line. */
export function preview(value, max = 300) {
  const text = typeof value === 'string' ? value : toJson(value) ?? '';
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}... (+${flat.length - max} chars)` : flat;
}

function line(level, message, meta) {
  const suffix = meta === undefined ? '' : ` ${toJson(meta)}`;
  return `[${stamp()}] [${level}] ${message}${suffix}`;
}

export const logger = {
  info: (message, meta) => console.log(line('INFO', message, meta)),
  warn: (message, meta) => console.warn(line('WARN', message, meta)),
  error: (message, meta) => console.error(line('ERROR', message, meta)),

  /** One line per tool execution: name, arguments and a preview of the result. */
  tool({ name, args, result, ok = true, durationMs }) {
    console.log(
      `[${stamp()}] [TOOL] name=${name} status=${ok ? 'ok' : 'error'} durationMs=${durationMs} ` +
        `args=${toJson(args)} result="${preview(result)}"`
    );
  },
};
