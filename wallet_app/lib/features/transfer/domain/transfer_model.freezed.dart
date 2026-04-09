// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'transfer_model.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

TransferResponse _$TransferResponseFromJson(Map<String, dynamic> json) {
  return _TransferResponse.fromJson(json);
}

/// @nodoc
mixin _$TransferResponse {
// 10-character uppercase alphanumeric ID — e.g. 'TXN4K2MNPQ'
  String get referenceId => throw _privateConstructorUsedError;
  String get debitTransactionId => throw _privateConstructorUsedError;
  String get creditTransactionId => throw _privateConstructorUsedError;
  double get amount => throw _privateConstructorUsedError;
  String get currency => throw _privateConstructorUsedError;
  String get status => throw _privateConstructorUsedError;
  DateTime get createdAt => throw _privateConstructorUsedError;

  /// Serializes this TransferResponse to a JSON map.
  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;

  /// Create a copy of TransferResponse
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  $TransferResponseCopyWith<TransferResponse> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $TransferResponseCopyWith<$Res> {
  factory $TransferResponseCopyWith(
          TransferResponse value, $Res Function(TransferResponse) then) =
      _$TransferResponseCopyWithImpl<$Res, TransferResponse>;
  @useResult
  $Res call(
      {String referenceId,
      String debitTransactionId,
      String creditTransactionId,
      double amount,
      String currency,
      String status,
      DateTime createdAt});
}

/// @nodoc
class _$TransferResponseCopyWithImpl<$Res, $Val extends TransferResponse>
    implements $TransferResponseCopyWith<$Res> {
  _$TransferResponseCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of TransferResponse
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? referenceId = null,
    Object? debitTransactionId = null,
    Object? creditTransactionId = null,
    Object? amount = null,
    Object? currency = null,
    Object? status = null,
    Object? createdAt = null,
  }) {
    return _then(_value.copyWith(
      referenceId: null == referenceId
          ? _value.referenceId
          : referenceId // ignore: cast_nullable_to_non_nullable
              as String,
      debitTransactionId: null == debitTransactionId
          ? _value.debitTransactionId
          : debitTransactionId // ignore: cast_nullable_to_non_nullable
              as String,
      creditTransactionId: null == creditTransactionId
          ? _value.creditTransactionId
          : creditTransactionId // ignore: cast_nullable_to_non_nullable
              as String,
      amount: null == amount
          ? _value.amount
          : amount // ignore: cast_nullable_to_non_nullable
              as double,
      currency: null == currency
          ? _value.currency
          : currency // ignore: cast_nullable_to_non_nullable
              as String,
      status: null == status
          ? _value.status
          : status // ignore: cast_nullable_to_non_nullable
              as String,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$TransferResponseImplCopyWith<$Res>
    implements $TransferResponseCopyWith<$Res> {
  factory _$$TransferResponseImplCopyWith(_$TransferResponseImpl value,
          $Res Function(_$TransferResponseImpl) then) =
      __$$TransferResponseImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String referenceId,
      String debitTransactionId,
      String creditTransactionId,
      double amount,
      String currency,
      String status,
      DateTime createdAt});
}

/// @nodoc
class __$$TransferResponseImplCopyWithImpl<$Res>
    extends _$TransferResponseCopyWithImpl<$Res, _$TransferResponseImpl>
    implements _$$TransferResponseImplCopyWith<$Res> {
  __$$TransferResponseImplCopyWithImpl(_$TransferResponseImpl _value,
      $Res Function(_$TransferResponseImpl) _then)
      : super(_value, _then);

  /// Create a copy of TransferResponse
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? referenceId = null,
    Object? debitTransactionId = null,
    Object? creditTransactionId = null,
    Object? amount = null,
    Object? currency = null,
    Object? status = null,
    Object? createdAt = null,
  }) {
    return _then(_$TransferResponseImpl(
      referenceId: null == referenceId
          ? _value.referenceId
          : referenceId // ignore: cast_nullable_to_non_nullable
              as String,
      debitTransactionId: null == debitTransactionId
          ? _value.debitTransactionId
          : debitTransactionId // ignore: cast_nullable_to_non_nullable
              as String,
      creditTransactionId: null == creditTransactionId
          ? _value.creditTransactionId
          : creditTransactionId // ignore: cast_nullable_to_non_nullable
              as String,
      amount: null == amount
          ? _value.amount
          : amount // ignore: cast_nullable_to_non_nullable
              as double,
      currency: null == currency
          ? _value.currency
          : currency // ignore: cast_nullable_to_non_nullable
              as String,
      status: null == status
          ? _value.status
          : status // ignore: cast_nullable_to_non_nullable
              as String,
      createdAt: null == createdAt
          ? _value.createdAt
          : createdAt // ignore: cast_nullable_to_non_nullable
              as DateTime,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$TransferResponseImpl implements _TransferResponse {
  const _$TransferResponseImpl(
      {required this.referenceId,
      required this.debitTransactionId,
      required this.creditTransactionId,
      required this.amount,
      required this.currency,
      required this.status,
      required this.createdAt});

  factory _$TransferResponseImpl.fromJson(Map<String, dynamic> json) =>
      _$$TransferResponseImplFromJson(json);

// 10-character uppercase alphanumeric ID — e.g. 'TXN4K2MNPQ'
  @override
  final String referenceId;
  @override
  final String debitTransactionId;
  @override
  final String creditTransactionId;
  @override
  final double amount;
  @override
  final String currency;
  @override
  final String status;
  @override
  final DateTime createdAt;

  @override
  String toString() {
    return 'TransferResponse(referenceId: $referenceId, debitTransactionId: $debitTransactionId, creditTransactionId: $creditTransactionId, amount: $amount, currency: $currency, status: $status, createdAt: $createdAt)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$TransferResponseImpl &&
            (identical(other.referenceId, referenceId) ||
                other.referenceId == referenceId) &&
            (identical(other.debitTransactionId, debitTransactionId) ||
                other.debitTransactionId == debitTransactionId) &&
            (identical(other.creditTransactionId, creditTransactionId) ||
                other.creditTransactionId == creditTransactionId) &&
            (identical(other.amount, amount) || other.amount == amount) &&
            (identical(other.currency, currency) ||
                other.currency == currency) &&
            (identical(other.status, status) || other.status == status) &&
            (identical(other.createdAt, createdAt) ||
                other.createdAt == createdAt));
  }

  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  int get hashCode => Object.hash(runtimeType, referenceId, debitTransactionId,
      creditTransactionId, amount, currency, status, createdAt);

  /// Create a copy of TransferResponse
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$TransferResponseImplCopyWith<_$TransferResponseImpl> get copyWith =>
      __$$TransferResponseImplCopyWithImpl<_$TransferResponseImpl>(
          this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$TransferResponseImplToJson(
      this,
    );
  }
}

abstract class _TransferResponse implements TransferResponse {
  const factory _TransferResponse(
      {required final String referenceId,
      required final String debitTransactionId,
      required final String creditTransactionId,
      required final double amount,
      required final String currency,
      required final String status,
      required final DateTime createdAt}) = _$TransferResponseImpl;

  factory _TransferResponse.fromJson(Map<String, dynamic> json) =
      _$TransferResponseImpl.fromJson;

// 10-character uppercase alphanumeric ID — e.g. 'TXN4K2MNPQ'
  @override
  String get referenceId;
  @override
  String get debitTransactionId;
  @override
  String get creditTransactionId;
  @override
  double get amount;
  @override
  String get currency;
  @override
  String get status;
  @override
  DateTime get createdAt;

  /// Create a copy of TransferResponse
  /// with the given fields replaced by the non-null parameter values.
  @override
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$TransferResponseImplCopyWith<_$TransferResponseImpl> get copyWith =>
      throw _privateConstructorUsedError;
}

TransferRequest _$TransferRequestFromJson(Map<String, dynamic> json) {
  return _TransferRequest.fromJson(json);
}

/// @nodoc
mixin _$TransferRequest {
  String get receiverWalletId => throw _privateConstructorUsedError;
  double get amount => throw _privateConstructorUsedError;
  String? get note => throw _privateConstructorUsedError;

  /// Serializes this TransferRequest to a JSON map.
  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;

  /// Create a copy of TransferRequest
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  $TransferRequestCopyWith<TransferRequest> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $TransferRequestCopyWith<$Res> {
  factory $TransferRequestCopyWith(
          TransferRequest value, $Res Function(TransferRequest) then) =
      _$TransferRequestCopyWithImpl<$Res, TransferRequest>;
  @useResult
  $Res call({String receiverWalletId, double amount, String? note});
}

/// @nodoc
class _$TransferRequestCopyWithImpl<$Res, $Val extends TransferRequest>
    implements $TransferRequestCopyWith<$Res> {
  _$TransferRequestCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  /// Create a copy of TransferRequest
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? receiverWalletId = null,
    Object? amount = null,
    Object? note = freezed,
  }) {
    return _then(_value.copyWith(
      receiverWalletId: null == receiverWalletId
          ? _value.receiverWalletId
          : receiverWalletId // ignore: cast_nullable_to_non_nullable
              as String,
      amount: null == amount
          ? _value.amount
          : amount // ignore: cast_nullable_to_non_nullable
              as double,
      note: freezed == note
          ? _value.note
          : note // ignore: cast_nullable_to_non_nullable
              as String?,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$TransferRequestImplCopyWith<$Res>
    implements $TransferRequestCopyWith<$Res> {
  factory _$$TransferRequestImplCopyWith(_$TransferRequestImpl value,
          $Res Function(_$TransferRequestImpl) then) =
      __$$TransferRequestImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call({String receiverWalletId, double amount, String? note});
}

/// @nodoc
class __$$TransferRequestImplCopyWithImpl<$Res>
    extends _$TransferRequestCopyWithImpl<$Res, _$TransferRequestImpl>
    implements _$$TransferRequestImplCopyWith<$Res> {
  __$$TransferRequestImplCopyWithImpl(
      _$TransferRequestImpl _value, $Res Function(_$TransferRequestImpl) _then)
      : super(_value, _then);

  /// Create a copy of TransferRequest
  /// with the given fields replaced by the non-null parameter values.
  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? receiverWalletId = null,
    Object? amount = null,
    Object? note = freezed,
  }) {
    return _then(_$TransferRequestImpl(
      receiverWalletId: null == receiverWalletId
          ? _value.receiverWalletId
          : receiverWalletId // ignore: cast_nullable_to_non_nullable
              as String,
      amount: null == amount
          ? _value.amount
          : amount // ignore: cast_nullable_to_non_nullable
              as double,
      note: freezed == note
          ? _value.note
          : note // ignore: cast_nullable_to_non_nullable
              as String?,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$TransferRequestImpl implements _TransferRequest {
  const _$TransferRequestImpl(
      {required this.receiverWalletId, required this.amount, this.note});

  factory _$TransferRequestImpl.fromJson(Map<String, dynamic> json) =>
      _$$TransferRequestImplFromJson(json);

  @override
  final String receiverWalletId;
  @override
  final double amount;
  @override
  final String? note;

  @override
  String toString() {
    return 'TransferRequest(receiverWalletId: $receiverWalletId, amount: $amount, note: $note)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$TransferRequestImpl &&
            (identical(other.receiverWalletId, receiverWalletId) ||
                other.receiverWalletId == receiverWalletId) &&
            (identical(other.amount, amount) || other.amount == amount) &&
            (identical(other.note, note) || other.note == note));
  }

  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  int get hashCode => Object.hash(runtimeType, receiverWalletId, amount, note);

  /// Create a copy of TransferRequest
  /// with the given fields replaced by the non-null parameter values.
  @JsonKey(includeFromJson: false, includeToJson: false)
  @override
  @pragma('vm:prefer-inline')
  _$$TransferRequestImplCopyWith<_$TransferRequestImpl> get copyWith =>
      __$$TransferRequestImplCopyWithImpl<_$TransferRequestImpl>(
          this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$TransferRequestImplToJson(
      this,
    );
  }
}

abstract class _TransferRequest implements TransferRequest {
  const factory _TransferRequest(
      {required final String receiverWalletId,
      required final double amount,
      final String? note}) = _$TransferRequestImpl;

  factory _TransferRequest.fromJson(Map<String, dynamic> json) =
      _$TransferRequestImpl.fromJson;

  @override
  String get receiverWalletId;
  @override
  double get amount;
  @override
  String? get note;

  /// Create a copy of TransferRequest
  /// with the given fields replaced by the non-null parameter values.
  @override
  @JsonKey(includeFromJson: false, includeToJson: false)
  _$$TransferRequestImplCopyWith<_$TransferRequestImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
