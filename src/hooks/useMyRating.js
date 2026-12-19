import { useCallback, useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContextValue';
import { getMyRatings, myRatingFor, rateProduct, subscribeRatings } from '../services/productRatings';

/**
 * const { myRating, rate } = useMyRating(product.id)
 * rate(4) saves it (services/productRatings) and resolves true when saved.
 * When the server needs a signed-in customer, it opens the login page and comes back here after.
 */
export function useMyRating(productId) {
  useSyncExternalStore(subscribeRatings, getMyRatings, getMyRatings);
  const myRating = myRatingFor(productId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const rate = useCallback(
    async (stars) => {
      try {
        const result = await rateProduct(productId, stars, { signedIn: Boolean(user) });
        if (result.needLogin) {
          navigate('/login', { state: { from: location.pathname + location.search } });
          return false;
        }
        return result.ok;
      } catch {
        return false;
      }
    },
    [productId, user, navigate, location.pathname, location.search]
  );

  return { myRating, rate };
}
