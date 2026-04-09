import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../data/wallet_service.dart';
import '../domain/wallet_model.dart';

final walletServiceProvider = Provider<WalletService>((ref) {
  return WalletService(ref.watch(apiClientProvider));
});

final walletProvider = FutureProvider.autoDispose<WalletModel>((ref) async {
  final service = ref.watch(walletServiceProvider);
  return service.getMyWallet();
});
