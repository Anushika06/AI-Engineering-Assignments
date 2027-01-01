import * as mapStore from "./memory.service.js";

// "stateless" and "array" are kept from the earlier stages so the three can be compared.
const sharedMessages = [];

const stores = {
  stateless: {
    getHistory: () => [],
    saveTurn: () => {},
    clearConversation: () => {},
  },
  array: {
    getHistory: () => [...sharedMessages],
    saveTurn: (id, user, assistant) => {
      sharedMessages.push({ role: "user", content: user }, { role: "assistant", content: assistant });
    },
    clearConversation: () => {
      sharedMessages.length = 0;
    },
  },
  map: mapStore,
};

export function historyStore(mode = process.env.MEMORY_MODE || "map") {
  if (!stores[mode]) throw new Error(`Unknown MEMORY_MODE: ${mode}`);
  return stores[mode];
}
