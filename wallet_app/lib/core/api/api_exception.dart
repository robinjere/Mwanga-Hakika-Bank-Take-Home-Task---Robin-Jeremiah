class ApiException implements Exception {
  final int statusCode;
  final String message;
  final String? errorCode;

  const ApiException(this.statusCode, this.message, {this.errorCode});

  @override
  String toString() => message;

  bool get isUnauthorized => statusCode == 401;
  bool get isForbidden => statusCode == 403;
  bool get isNotFound => statusCode == 404;
  bool get isConflict => statusCode == 409;
  bool get isUnprocessable => statusCode == 422;
  bool get isTooManyRequests => statusCode == 429;
  bool get isServerError => statusCode >= 500;
  bool get isNetworkError => statusCode == 0;
}
