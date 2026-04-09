// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'transfer_model.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$TransferResponseImpl _$$TransferResponseImplFromJson(
        Map<String, dynamic> json) =>
    _$TransferResponseImpl(
      referenceId: json['referenceId'] as String,
      debitTransactionId: json['debitTransactionId'] as String,
      creditTransactionId: json['creditTransactionId'] as String,
      amount: (json['amount'] as num).toDouble(),
      currency: json['currency'] as String,
      status: json['status'] as String,
      createdAt: DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$$TransferResponseImplToJson(
        _$TransferResponseImpl instance) =>
    <String, dynamic>{
      'referenceId': instance.referenceId,
      'debitTransactionId': instance.debitTransactionId,
      'creditTransactionId': instance.creditTransactionId,
      'amount': instance.amount,
      'currency': instance.currency,
      'status': instance.status,
      'createdAt': instance.createdAt.toIso8601String(),
    };

_$TransferRequestImpl _$$TransferRequestImplFromJson(
        Map<String, dynamic> json) =>
    _$TransferRequestImpl(
      receiverWalletId: json['receiverWalletId'] as String,
      amount: (json['amount'] as num).toDouble(),
      note: json['note'] as String?,
    );

Map<String, dynamic> _$$TransferRequestImplToJson(
        _$TransferRequestImpl instance) =>
    <String, dynamic>{
      'receiverWalletId': instance.receiverWalletId,
      'amount': instance.amount,
      'note': instance.note,
    };
