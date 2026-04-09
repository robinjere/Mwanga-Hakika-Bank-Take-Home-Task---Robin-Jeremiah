import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../data/transfer_service.dart';
import '../domain/transfer_model.dart';

final transferServiceProvider = Provider<TransferService>((ref) {
  return TransferService(ref.watch(apiClientProvider));
});

class TransferNotifier
    extends StateNotifier<AsyncValue<TransferResponse?>> {
  final TransferService _service;

  TransferNotifier(this._service) : super(const AsyncValue.data(null));

  Future<TransferResponse?> transfer({
    required String receiverWalletId,
    required double amount,
    String? note,
    required String idempotencyKey,
  }) async {
    state = const AsyncValue.loading();
    try {
      final response = await _service.transfer(
        receiverWalletId: receiverWalletId,
        amount: amount,
        note: note,
        idempotencyKey: idempotencyKey,
      );
      state = AsyncValue.data(response);
      return response;
    } catch (e, st) {
      state = AsyncValue.error(e, st);
      return null;
    }
  }
}

final transferProvider =
    StateNotifierProvider.autoDispose<TransferNotifier, AsyncValue<TransferResponse?>>(
        (ref) {
  return TransferNotifier(ref.watch(transferServiceProvider));
});
