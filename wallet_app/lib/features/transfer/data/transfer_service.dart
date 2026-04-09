import '../../../core/api/api_client.dart';
import '../domain/transfer_model.dart';

class TransferService {
  final ApiClient _client;

  TransferService(this._client);

  Future<TransferResponse> transfer({
    required String receiverWalletId,
    required double amount,
    String? note,
    required String idempotencyKey,
  }) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/transfers',
      data: TransferRequest(
        receiverWalletId: receiverWalletId,
        amount: amount,
        note: note,
      ).toJson(),
      headers: {'Idempotency-Key': idempotencyKey},
    );
    return TransferResponse.fromJson(res.data!);
  }

  Future<void> bulkTransfer(
      List<Map<String, dynamic>> transfers, String idempotencyKey) async {
    await _client.post<void>(
      '/transfers/bulk',
      data: transfers,
      headers: {'Idempotency-Key': idempotencyKey},
    );
  }
}
