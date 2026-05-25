import { create } from 'zustand'
import { notificationService } from '../services/api'
import soundEngine from '../sounds/SoundEngine'

const MAX_UNREAD = 40
const fmtCount = (n) => ({
  count:   n,
  display: n > MAX_UNREAD ? `${MAX_UNREAD}+` : String(n),
  capped:  n > MAX_UNREAD,
})

const useNotificationStore = create((set, get) => ({
  // ── Core Data ───────────────────────────────────────────────────────
  notifications:   [],
  total:           0,
  unreadCount:     { count: 0, display: '0', capped: false },
  stats:           null,
  isLoading:       false,
  isFetchingMore:  false,
  hasMore:         false,
  offset:          0,
  error:           null,

  // ── Filters ─────────────────────────────────────────────────────────
  filters: { read_status: null, type: null, priority: null, search: '' },

  // ── Selection ───────────────────────────────────────────────────────
  selectedIds:   new Set(),
  isSelectMode:  false,

  // ── Toast ───────────────────────────────────────────────────────────
  toasts: [],

  // ── WebSocket ───────────────────────────────────────────────────────
  wsConnected:    false,
  wsReconnecting: false,

  // ── UI State ────────────────────────────────────────────────────────
  activeTab:          'all',
  commandOpen:        false,
  searchOpen:         false,
  schedulerOpen:      false,
  exportOpen:         false,
  settingsOpen:       false,
  sidebarCollapsed:   false,
  viewMode:           'list',
  groupByDate:        false,
  showAvatars:        true,
  autoMarkReadDelay:  0,
  pinnedIds:          new Set(),
  archivedIds:        new Set(),

  // ── Sound ───────────────────────────────────────────────────────────
  soundEnabled:  true,
  notifVolume:   0.6,
  soundTheme:    'crystal',   // ← NEW

  // ── Scheduled / Rules ───────────────────────────────────────────────
  scheduled: [],
  rules:     [],

  // ── WS setters ──────────────────────────────────────────────────────
  setWsConnected:   (v) => set({ wsConnected: v }),
  setWsReconnecting:(v) => set({ wsReconnecting: v }),

  // ── UI toggles ──────────────────────────────────────────────────────
  setActiveTab:         (tab)  => set({ activeTab: tab }),
  setCommandOpen:       (v)    => set({ commandOpen: v }),
  setSearchOpen:        (v)    => set({ searchOpen: v }),
  setSchedulerOpen:     (v)    => set({ schedulerOpen: v }),
  setExportOpen:        (v)    => set({ exportOpen: v }),
  setSettingsOpen:      (v)    => set({ settingsOpen: v }),
  toggleSidebar:        ()     => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setViewMode:          (mode) => set({ viewMode: mode }),
  setGroupByDate:       (v)    => set({ groupByDate: v }),
  setShowAvatars:       (v)    => set({ showAvatars: v }),
  setAutoMarkReadDelay: (v)    => set({ autoMarkReadDelay: v }),

  // ── Sound setters ───────────────────────────────────────────────────
  setSoundEnabled: (v) => {
    set({ soundEnabled: v })
    soundEngine.setEnabled(v)
  },
  setNotifVolume: (v) => {
    set({ notifVolume: v })
    soundEngine.setVolume(v)
  },
  setSoundTheme: (theme) => {          // ← NEW
    set({ soundTheme: theme })
    soundEngine.setTheme(theme)
  },

  // ── Filters ─────────────────────────────────────────────────────────
  setFilter: (key, value) => {
    set((s) => ({
      filters:       { ...s.filters, [key]: value },
      offset:        0,
      notifications: [],
    }))
    get().fetchNotifications(true)
  },
  setSearch: (q) =>
    set((s) => ({ filters: { ...s.filters, search: q } })),
  resetFilters: () => {
    set({
      filters:       { read_status: null, type: null, priority: null, search: '' },
      offset:        0,
      notifications: [],
    })
    get().fetchNotifications(true)
  },

  // ── Selection ───────────────────────────────────────────────────────
  toggleSelectMode: () =>
    set((s) => ({ isSelectMode: !s.isSelectMode, selectedIds: new Set() })),
  toggleSelect: (id) =>
    set((s) => {
      const next = new Set(s.selectedIds)
      next.has(id) ? next.delete(id) : next.add(id)
      return { selectedIds: next }
    }),
  selectAll: () =>
    set((s) => ({
      selectedIds: new Set(s.notifications.map((n) => n.id)),
    })),
  clearSelection: () => set({ selectedIds: new Set() }),

  // ── Pin / Archive ───────────────────────────────────────────────────
  togglePin: (id) =>
    set((s) => {
      const next = new Set(s.pinnedIds)
      next.has(id) ? next.delete(id) : next.add(id)
      return { pinnedIds: next }
    }),
  toggleArchive: (id) =>
    set((s) => {
      const next = new Set(s.archivedIds)
      next.has(id) ? next.delete(id) : next.add(id)
      return { archivedIds: next }
    }),

  // ── Fetch ───────────────────────────────────────────────────────────
  fetchNotifications: async (reset = false) => {
    const { filters, offset, isFetchingMore, isLoading } = get()
    if (!reset && (isLoading || isFetchingMore)) return
    const off = reset ? 0 : offset
    set({ isLoading: reset, isFetchingMore: !reset, error: null })
    try {
      const params = {
        user_id: 'user_1',
        limit:   20,
        offset:  off,
        ...(filters.read_status !== null && { read_status: filters.read_status }),
        ...(filters.type       && { type:     filters.type     }),
        ...(filters.priority   && { priority: filters.priority }),
      }
      const data = await notificationService.getNotifications(params)
      set((s) => ({
        notifications: reset
          ? data.notifications
          : [...s.notifications, ...data.notifications],
        total:         data.total,
        unreadCount:   fmtCount(data.unread_count),
        hasMore:       data.has_more,
        offset:        off + data.notifications.length,
        isLoading:     false,
        isFetchingMore:false,
      }))
    } catch (err) {
      set({ error: err.message, isLoading: false, isFetchingMore: false })
    }
  },

  fetchMore:  () => get().fetchNotifications(false),
  fetchStats: async () => {
    try {
      const stats = await notificationService.getStats('user_1')
      set({ stats })
    } catch {}
  },

  // ── Real-time ───────────────────────────────────────────────────────
  addNotificationRealtime: (notification, unreadData) => {
    set((s) => ({
      notifications: [notification, ...s.notifications],
      total:         s.total + 1,
      unreadCount:   unreadData || fmtCount(s.unreadCount.count + 1),
    }))
    get().fetchStats()
    get().applyRules(notification)
    // ── Play sound ──
    const { soundEnabled, soundTheme, notifVolume } = get()
    if (soundEnabled) {
      soundEngine.setVolume(notifVolume)
      soundEngine.playForNotification(
        notification.type,
        notification.priority,
        soundTheme
      )
    }
  },

  updateFromWsEvent: (event, data) => {
    if (event === 'notification_read') {
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === data.id ? { ...n, read_status: true } : n
        ),
        unreadCount: data.unread_count || s.unreadCount,
      }))
    } else if (event === 'all_read') {
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read_status: true })),
        unreadCount:   data.unread_count || { count: 0, display: '0', capped: false },
      }))
    } else if (event === 'notification_deleted') {
      set((s) => ({
        notifications: s.notifications.filter((n) => n.id !== data.id),
        unreadCount:   data.unread_count || s.unreadCount,
      }))
    }
  },

  // ── CRUD ────────────────────────────────────────────────────────────
  markAsRead: async (id) => {
    try {
      await notificationService.markAsRead(id, 'user_1')
      set((s) => ({
        notifications: s.notifications.map((n) =>
          n.id === id ? { ...n, read_status: true } : n
        ),
        unreadCount: fmtCount(Math.max(0, s.unreadCount.count - 1)),
      }))
      get().fetchStats()
    } catch (err) {
      get().addToast({ type: 'error', title: 'Error', message: err.message })
    }
  },

  markAllRead: async () => {
    try {
      const r = await notificationService.markAllRead('user_1')
      set((s) => ({
        notifications: s.notifications.map((n) => ({ ...n, read_status: true })),
        unreadCount:   { count: 0, display: '0', capped: false },
      }))
      get().addToast({
        type:    'success',
        title:   'All caught up!',
        message: `${r.affected} notifications marked read`,
      })
      get().fetchStats()
    } catch (err) {
      get().addToast({ type: 'error', title: 'Error', message: err.message })
    }
  },

  bulkMarkRead: async () => {
    const { selectedIds } = get()
    try {
      await Promise.all(
        [...selectedIds].map((id) =>
          notificationService.markAsRead(id, 'user_1')
        )
      )
      set((s) => {
        const freed = [...selectedIds].filter((id) =>
          s.notifications.find((n) => n.id === id && !n.read_status)
        ).length
        return {
          notifications: s.notifications.map((n) =>
            selectedIds.has(n.id) ? { ...n, read_status: true } : n
          ),
          unreadCount:   fmtCount(Math.max(0, s.unreadCount.count - freed)),
          selectedIds:   new Set(),
        }
      })
      get().addToast({
        type:    'success',
        title:   'Done',
        message: `${selectedIds.size} marked as read`,
      })
      get().fetchStats()
    } catch (err) {
      get().addToast({ type: 'error', title: 'Error', message: err.message })
    }
  },

  bulkDelete: async () => {
    const { selectedIds } = get()
    try {
      await Promise.all(
        [...selectedIds].map((id) =>
          notificationService.deleteNotification(id, 'user_1')
        )
      )
      set((s) => ({
        notifications: s.notifications.filter((n) => !selectedIds.has(n.id)),
        total:         Math.max(0, s.total - selectedIds.size),
        selectedIds:   new Set(),
        isSelectMode:  false,
      }))
      get().addToast({
        type:    'success',
        title:   'Deleted',
        message: `${selectedIds.size} notifications removed`,
      })
      get().fetchStats()
    } catch (err) {
      get().addToast({ type: 'error', title: 'Error', message: err.message })
    }
  },

  deleteNotification: async (id) => {
    try {
      await notificationService.deleteNotification(id, 'user_1')
      set((s) => {
        const del = s.notifications.find((n) => n.id === id)
        return {
          notifications: s.notifications.filter((n) => n.id !== id),
          total:         Math.max(0, s.total - 1),
          unreadCount:   fmtCount(
            Math.max(0, s.unreadCount.count - (!del?.read_status ? 1 : 0))
          ),
        }
      })
      get().fetchStats()
    } catch (err) {
      get().addToast({ type: 'error', title: 'Error', message: err.message })
    }
  },

  deleteAllRead: async () => {
    try {
      const r = await notificationService.deleteAllRead('user_1')
      set((s) => ({
        notifications: s.notifications.filter((n) => !n.read_status),
        total:         Math.max(0, s.total - r.affected),
      }))
      get().addToast({
        type:    'info',
        title:   'Cleaned up',
        message: `${r.affected} read notifications cleared`,
      })
      get().fetchStats()
    } catch (err) {
      get().addToast({ type: 'error', title: 'Error', message: err.message })
    }
  },

  // ── Scheduler ───────────────────────────────────────────────────────
  addScheduled:    (item) =>
    set((s) => ({ scheduled: [...s.scheduled, { ...item, id: Date.now() }] })),
  removeScheduled: (id)   =>
    set((s) => ({ scheduled: s.scheduled.filter((x) => x.id !== id) })),

  // ── Rules ───────────────────────────────────────────────────────────
  addRule:    (rule) =>
    set((s) => ({
      rules: [...s.rules, { ...rule, id: Date.now(), enabled: true }],
    })),
  toggleRule: (id)   =>
    set((s) => ({
      rules: s.rules.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    })),
  deleteRule: (id)   =>
    set((s) => ({ rules: s.rules.filter((r) => r.id !== id) })),
  applyRules: (notification) => {
    const { rules, addToast, soundEnabled, notifVolume, soundTheme } = get()
    rules.filter((r) => r.enabled).forEach((rule) => {
      if (
        rule.condition === 'type' &&
        notification.type === rule.value &&
        rule.action === 'toast'
      ) {
        addToast({
          type:    notification.type,
          title:   `Rule: ${rule.name}`,
          message: notification.message,
        })
      }
      if (
        rule.condition === 'priority' &&
        notification.priority === rule.value &&
        rule.action === 'sound' &&
        soundEnabled
      ) {
        soundEngine.setVolume(notifVolume)
        soundEngine.playForNotification(
          notification.type,
          notification.priority,
          soundTheme
        )
      }
    })
  },

  // ── Toast ───────────────────────────────────────────────────────────
  addToast: (toast) => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    set((s) => ({
      toasts: [...s.toasts, { id, ...toast, at: Date.now() }],
    }))
    setTimeout(() => get().removeToast(id), 4800)
    return id
  },
  removeToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

  // ── Computed ────────────────────────────────────────────────────────
  getFiltered: () => {
    const { notifications, filters, pinnedIds, archivedIds } = get()
    let list = notifications.filter((n) => !archivedIds.has(n.id))
    if (filters.search) {
      const q = filters.search.toLowerCase()
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q)   ||
          n.message.toLowerCase().includes(q) ||
          n.source?.toLowerCase().includes(q)
      )
    }
    return [...list].sort((a, b) => {
      if (pinnedIds.has(a.id) && !pinnedIds.has(b.id)) return -1
      if (!pinnedIds.has(a.id) && pinnedIds.has(b.id)) return  1
      return 0
    })
  },
}))

export default useNotificationStore