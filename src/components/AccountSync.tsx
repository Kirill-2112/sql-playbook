import { useEffect } from 'react'
import { currentAccess } from '../progress/access'
import { hasAccountActivity, startAccounts, watchProgress } from '../progress/account'

// Starts accounts at launch (the app opens for someone signed in; a guest needs them only once they sign in) and keeps
// progress in sync.
export function AccountSync() {
  useEffect(() => {
    if (!currentAccess().guest || hasAccountActivity()) void startAccounts()
    return watchProgress()
  }, [])
  return null
}
