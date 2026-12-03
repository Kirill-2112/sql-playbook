import { Navigate, Outlet } from 'react-router-dom'
import styled from 'styled-components'
import { useAccess } from '../progress/access'
import { useAccount } from '../progress/account'
import { Loader } from './Loader'

/**
 * The app opens for someone signed in, or a guest ("Try without an account"); everyone else starts at the welcome.
 * Where accounts are not set up (local development, or no connection on the very first start) it stays open.
 */
export function AccessGate() {
  const account = useAccount()
  const { guest } = useAccess()
  if (guest || account.status === 'signed-in' || account.status === 'unavailable') return <Outlet />
  if (account.status === 'loading')
    return (
      <Center>
        <Loader fill />
      </Center>
    )
  return <Navigate to="/welcome" replace />
}

const Center = styled.div`
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
`
