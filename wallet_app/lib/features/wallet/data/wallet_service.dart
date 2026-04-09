import '../../../core/api/api_client.dart';
import '../domain/wallet_model.dart';

class WalletService {
  final ApiClient _client;

  WalletService(this._client);

  Future<WalletModel> getMyWallet() async {
    final res =
        await _client.get<Map<String, dynamic>>('/wallets/me');
    return WalletModel.fromJson(res.data!);
  }
}
