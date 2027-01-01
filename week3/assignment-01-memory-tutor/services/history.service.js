// Stage 1 keeps nothing. Stage 2 keeps one array that every conversation shares.
const sharedMessages = [];

const stores = {
  stateless: {
    getHistory: () => [],
    saveTurn: () => {},
  },
  array: {
    getHistory: () => [...sharedMessages],
    saveTurn: (id, user, assistant) => {
      sharedMessages.push({ role: "user", content: user }, { role: "assistant", content: assistant });
    },
  },
};

export function historyStore(mode = process.env.MEMORY_MODE || "array") {
  if (!stores[mode]) throw new Error(`Unknown MEMORY_MODE: ${mode}`);
  return stores[mode];
}
