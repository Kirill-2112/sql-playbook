import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { setGuest, useAccess } from '../progress/access'
import { useAccount } from '../progress/account'
import { useProgress } from '../progress/store'
import { BackButton } from './BackButton'
import { Mascot } from './Mascot'
import { SignInOptions } from './SignInOptions'

/**
 * "Welcome back" for "I already have an account", or "Create your profile" for a guest (state.mode = 'create', from
 * the profile or the reminder after a lesson). Once signed in: home, back to the profile, or the first-launch question
 * when the account has no progress yet.
 */
export function SignInPage() {
  const account = useAccount()
  const { guest } = useAccess()
  const progress = useProgress()
  const navigate = useNavigate()
  const state = (useLocation().state as { from?: string; mode?: 'create' } | null) ?? {}
  const from = state.from?.startsWith('/') ? state.from : undefined
  const create = state.mode === 'create'

  useEffect(() => {
    if (account.status !== 'signed-in') return
    if (!progress.onboarded) navigate('/welcome', { replace: true, state: { step: 1 } })
    else navigate(from === '/profile' ? '/profile' : '/', { replace: true })
  }, [account.status, progress.onboarded, from, navigate])

  return (
    <Screen>
      <Top>
        <BackButton to={from ?? '/welcome'} label="Back" />
      </Top>
      <Body>
        <Mascot size={64} />
        <h1>{create ? 'Create your profile' : 'Welcome back'}</h1>
        <p>{create ? 'Keep your progress if you delete the app or change phones.' : 'Sign in the way you did before.'}</p>
        <SignInOptions
          onGuest={
            guest
              ? undefined
              : () => {
                  setGuest(true)
                  navigate(progress.onboarded ? '/' : '/welcome', { replace: true, state: { step: 1 } })
                }
          }
        />
      </Body>
    </Screen>
  )
}

const Screen = styled.div`
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.color.surface};
`

const Top = styled.header`
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: calc(${({ theme }) => theme.space.sm} + env(safe-area-inset-top)) ${({ theme }) => theme.space.md} 0;

  > a {
    margin: 0;
  }
`

const Body = styled.main`
  flex: 1;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.lg} ${({ theme }) => theme.space.md} calc(${({ theme }) => theme.space.xl} + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};

  h1 {
    font-size: ${({ theme }) => theme.size.xl};
    line-height: 1.15;
  }

  > p {
    color: ${({ theme }) => theme.color.muted};
    margin-bottom: ${({ theme }) => theme.space.sm};
  }
`
