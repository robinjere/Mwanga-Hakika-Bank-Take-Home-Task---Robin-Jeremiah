import '../../../core/api/api_client.dart';
import '../domain/transaction_model.dart';

class HistoryService {
  final ApiClient _client;

  HistoryService(this._client);

  Future<TransactionPage> getTransactions({
    int page = 0,
    int size = 20,
  }) async {
    final res = await _client.get<Map<String, dynamic>>(
      '/wallets/me/transactions',
      query: {'page': page, 'size': size},
    );
    return TransactionPage.fromJson(res.data!);
  }
}
