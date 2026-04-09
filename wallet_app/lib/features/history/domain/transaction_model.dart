import 'package:freezed_annotation/freezed_annotation.dart';

part 'transaction_model.freezed.dart';
part 'transaction_model.g.dart';

@freezed
class TransactionModel with _$TransactionModel {
  const factory TransactionModel({
    required String id,
    required String referenceId,
    required String type, // DEBIT | CREDIT
    required double amount,
    required String currency,
    required String status,
    String? note,
    required DateTime createdAt,
  }) = _TransactionModel;

  factory TransactionModel.fromJson(Map<String, dynamic> json) =>
      _$TransactionModelFromJson(json);
}

@freezed
class TransactionPage with _$TransactionPage {
  const factory TransactionPage({
    required List<TransactionModel> content,
    required int totalElements,
    required int totalPages,
    required int page,
    required int size,
  }) = _TransactionPage;

  factory TransactionPage.fromJson(Map<String, dynamic> json) =>
      _$TransactionPageFromJson(json);
}
