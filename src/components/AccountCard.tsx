import { useEffect, useState } from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'
import { useAccess } from '../progress/access'
import { deleteAccount, signOut, startAccounts, useAccount } from '../progress/account'

// The account on the profile: who is signed in and the last save, sign out, delete; or, for a guest, the way in.
export function AccountCard() {
  const account = useAccount()
  const { guest } = useAccess()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    void startAccounts()
  }, [])

  async function run(action: () => Promise<void>, done = '') {
    setBusy(true)
    setMessage('')
    try {
      await action()
      setMessage(done)
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <h2>Account</h2>
      {account.status === 'signed-in' ? (
        <>
          <Muted>
            Signed in as <strong>{account.email || 'Apple'}</strong>.
            {account.syncedAt && ` Saved at ${new Date(account.syncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`}
          </Muted>
          <Secondary type="button" disabled={busy} onClick={() => void run(() => signOut())}>
            Sign out
          </Secondary>
          <Danger type="button" disabled={busy} onClick={() => void run(() => signOut(true))}>
            Sign out on all devices
          </Danger>
          <Danger
            type="button"
            disabled={busy}
            onClick={() => {
              if (window.confirm('Delete your account and its saved progress? This cannot be undone.')) void run(deleteAccount)
            }}
          >
            Delete account
          </Danger>
        </>
      ) : (
        <>
          <Muted>{guest ? 'Your progress is only on this phone.' : 'Sign in to keep your progress on every device.'}</Muted>
          <Primary as={Link} to="/sign-in" state={{ mode: guest ? 'create' : undefined, from: '/profile' }}>
            {guest ? 'Create your profile' : 'Sign in'}
          </Primary>
        </>
      )}
      {message && <Status role="status">{message}</Status>}
    </Card>
  )
}

const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.surface};

  h2 {
    font-size: ${({ theme }) => theme.size.md};
  }
`


const Muted = styled.p`
  font-size: ${({ theme }) => theme.size.sm};
  color: ${({ theme }) => theme.color.muted};
`

const Status = styled.p`
  font-size: ${({ theme }) => theme.size.sm};
  color: ${({ theme }) => theme.color.ink};
`

const Primary = styled.button`
  min-height: 48px;
  display: grid;
  place-items: center;
  text-decoration: none;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.accent};
  color: ${({ theme }) => theme.color.surface};
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    background: ${({ theme }) => theme.color.lockedStrong};
    cursor: default;
  }
`

const Secondary = styled.button`
  min-height: 48px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.surface};
  color: ${({ theme }) => theme.color.accent};
  font: inherit;
  font-weight: 700;
  cursor: pointer;
`

const Danger = styled.button`
  align-self: flex-start;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.color.bad};
  font: inherit;
  font-size: ${({ theme }) => theme.size.sm};
  text-decoration: underline;
  cursor: pointer;
`

