import { useOutletContext } from 'react-router-dom';

/**
 * Inside the /account pages:
 * const { account, loading, preview, updateAccount, signOut } = useAccount();
 * account: the customer (services/account normalizeMe) | null (guest) | undefined (still loading)
 */
export const useAccount = () => useOutletContext();
