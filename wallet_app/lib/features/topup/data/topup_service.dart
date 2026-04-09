import '../../../core/api/api_client.dart';

class TopUpService {
  final ApiClient _client;

  TopUpService(this._client);

  Future<Map<String, dynamic>> requestTopUp({
    required String walletId,
    required double amount,
    required String currency,
    String? referenceNote,
    required String idempotencyKey,
  }) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/topup-requests',
      data: {
        'walletId': walletId,
        'amount': amount,
        'currency': currency,
        if (referenceNote != null && referenceNote.isNotEmpty)
          'referenceNote': referenceNote,
      },
      headers: {'Idempotency-Key': idempotencyKey},
    );
    return res.data!;
  }
}
