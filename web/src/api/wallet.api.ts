import api from '@/lib/axios';
import type { Wallet } from '@/types/wallet';

export async function getMyWallet(): Promise<Wallet> {
  const res = await api.get<Wallet>('/wallets/me');
  return res.data;
}
