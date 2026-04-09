import '../../../core/api/api_client.dart';
import '../domain/token_model.dart';

class AuthService {
  final ApiClient _client;

  AuthService(this._client);

  Future<TokenModel> login(String email, String password) async {
    final res = await _client.post<Map<String, dynamic>>(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    return TokenModel.fromJson(res.data!);
  }

  Future<void> register({
    required String email,
    required String password,
    required String fullName,
    required String phone,
  }) async {
    await _client.post<void>(
      '/auth/register',
      data: {
        'email': email,
        'password': password,
        'fullName': fullName,
        'phone': phone,
      },
    );
  }
}
