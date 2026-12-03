import { useSyncExternalStore } from 'react'

/**
 * How this device uses the app: signed in (account.ts), or as a guest who chose "Try without an account". Kept on the
 * device only (not part of the progress that syncs): being a guest is a choice made on this phone. `prompts` lists
 * the "Save your progress" reminders already shown to a guest, so each appears once.
 */
export interface Access {
  guest: boolean
  prompts: string[]
}

const KEY = 'sql-playbook.access.v1'
const EMPTY: Access = { guest: false, prompts: [] }

function load(): Access {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Access>) } : EMPTY
  } catch {
    return EMPTY
  }
}

let access = load()
const listeners = new Set<() => void>()

function save(next: Access) {
  access = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable: the choice lasts for this visit only.
  }
  listeners.forEach((l) => l())
}

export function useAccess(): Access {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => access,
    () => access,
  )
}

export function currentAccess(): Access {
  return access
}

export function setGuest(guest: boolean) {
  save({ ...access, guest })
}

export function markPromptShown(id: string) {
  if (!access.prompts.includes(id)) save({ ...access, prompts: [...access.prompts, id] })
}

/** After signing out or deleting the account: back to a fresh first launch. */
export function resetAccess() {
  save(EMPTY)
}
