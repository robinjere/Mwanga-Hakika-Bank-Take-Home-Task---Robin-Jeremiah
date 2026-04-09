import 'package:freezed_annotation/freezed_annotation.dart';

part 'transfer_model.freezed.dart';
part 'transfer_model.g.dart';

@freezed
class TransferResponse with _$TransferResponse {
  const factory TransferResponse({
    // 10-character uppercase alphanumeric ID — e.g. 'TXN4K2MNPQ'
    required String referenceId,
    required String debitTransactionId,
    required String creditTransactionId,
    required double amount,
    required String currency,
    required String status,
    required DateTime createdAt,
  }) = _TransferResponse;

  factory TransferResponse.fromJson(Map<String, dynamic> json) =>
      _$TransferResponseFromJson(json);
}

@freezed
class TransferRequest with _$TransferRequest {
  const factory TransferRequest({
    required String receiverWalletId,
    required double amount,
    String? note,
  }) = _TransferRequest;

  factory TransferRequest.fromJson(Map<String, dynamic> json) =>
      _$TransferRequestFromJson(json);
}
