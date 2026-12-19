import { Navigate, useLocation } from 'react-router-dom';
import { useAccount } from './accountContext';
import { Skeleton } from '../../components/account/AccountUi';

/** Sections that need a signed-in customer: guests go to the login page and come back after */
export default function RequireAccount({ children }) {
  const { account } = useAccount();
  const location = useLocation();
  if (account === undefined) return <Skeleton rows={3} />;
  if (!account) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
