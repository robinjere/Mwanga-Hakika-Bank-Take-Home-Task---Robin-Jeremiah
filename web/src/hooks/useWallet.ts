import { useQuery } from '@tanstack/react-query';
import * as walletApi from '@/api/wallet.api';

export function useMyWallet() {
  return useQuery({
    queryKey: ['wallet', 'me'],
    queryFn: walletApi.getMyWallet,
  });
}
