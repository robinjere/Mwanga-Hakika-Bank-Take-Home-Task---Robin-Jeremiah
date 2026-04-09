import 'package:dio/dio.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import '../secure_storage.dart';
import 'api_exception.dart';

class ApiClient {
  late final Dio _dio;
  final SecureStorage _storage;

  ApiClient(this._storage) {
    _dio = Dio(BaseOptions(
      baseUrl: dotenv.env['API_BASE_URL']!,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 30),
      headers: {'Content-Type': 'application/json'},
    ));

    // JWT injection + 401 refresh interceptor
    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.getAccessToken();
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        handler.next(options);
      },
      onError: (error, handler) async {
        if (error.response?.statusCode == 401) {
          final refreshed = await _tryRefreshToken();
          if (refreshed) {
            final token = await _storage.getAccessToken();
            error.requestOptions.headers['Authorization'] = 'Bearer $token';
            try {
              final retry = await _dio.fetch(error.requestOptions);
              return handler.resolve(retry);
            } catch (e) {
              return handler.next(error);
            }
          }
        }
        handler.next(error);
      },
    ));
  }

  Future<bool> _tryRefreshToken() async {
    try {
      final refresh = await _storage.getRefreshToken();
      if (refresh == null) return false;

      final res = await Dio().post(
        '${dotenv.env["API_BASE_URL"]}/auth/refresh',
        options: Options(headers: {'X-Refresh-Token': refresh}),
      );

      await _storage.saveTokens(
        res.data['accessToken'] as String,
        res.data['refreshToken'] as String,
      );
      return true;
    } catch (_) {
      await _storage.clear();
      return false;
    }
  }

  Future<Response<T>> get<T>(String path,
      {Map<String, dynamic>? query}) async {
    try {
      return await _dio.get<T>(path, queryParameters: query);
    } on DioException catch (e) {
      throw _mapError(e);
    }
  }

  Future<Response<T>> post<T>(String path,
      {dynamic data, Map<String, String>? headers}) async {
    try {
      return await _dio.post<T>(path,
          data: data, options: Options(headers: headers));
    } on DioException catch (e) {
      throw _mapError(e);
    }
  }

  ApiException _mapError(DioException e) {
    if (e.type == DioExceptionType.connectionError ||
        e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout) {
      return const ApiException(0, 'Network error. Check your connection.');
    }
    final status = e.response?.statusCode ?? 0;
    final body = e.response?.data;
    String message = 'An unexpected error occurred.';
    String? errorCode;
    if (body is Map<String, dynamic>) {
      message = (body['message'] as String?) ?? message;
      errorCode = body['error'] as String?;
    }
    return ApiException(status, message, errorCode: errorCode);
  }
}
