let events = []
const listeners = new Set()
function publish() { listeners.forEach(listener => listener()) }
export const eventStore = {
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
  getSnapshot: () => events,
  record(event, status = '等待发送') {
    const item = { id: event.event_id || crypto.randomUUID(), time: new Date().toLocaleTimeString(), title: event.message || event.exception?.values?.[0]?.value || event.transaction || 'SDK 事件', type: event.type || 'error', status, payload: event }
    events = [item, ...events.filter(previous => previous.id !== item.id)].slice(0, 20)
    publish()
  },
  update(id, status) {
    const index = events.findIndex(item => item.id === id)
    if (index === -1 || events[index].status === status) return
    const next = events.slice()
    next[index] = { ...events[index], status }
    events = next
    publish()
  },
  clear() {
    if (events.length === 0) return
    events = []
    publish()
  }
}
