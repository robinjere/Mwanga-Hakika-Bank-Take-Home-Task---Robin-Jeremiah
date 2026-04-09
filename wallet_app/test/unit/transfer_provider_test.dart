import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wallet_app/features/transfer/data/transfer_service.dart';
import 'package:wallet_app/features/transfer/domain/transfer_model.dart';
import 'package:wallet_app/features/transfer/providers/transfer_provider.dart';

class _MockTransferService extends Mock implements TransferService {}

void main() {
  late _MockTransferService mockService;

  setUp(() {
    mockService = _MockTransferService();
  });

  test('TransferProvider returns response with 10-char referenceId on success',
      () async {

    when(() => mockService.transfer(
          receiverWalletId: any(named: 'receiverWalletId'),
          amount: any(named: 'amount'),
          note: any(named: 'note'),
          idempotencyKey: any(named: 'idempotencyKey'),
        )).thenAnswer((_) async => TransferResponse(
          referenceId: 'TXN4K2MNPQ',
          debitTransactionId: 'AB12CD34EF',
          creditTransactionId: 'GH56IJ78KL',
          amount: 50000,
          currency: 'TZS',
          status: 'COMPLETED',
          createdAt: DateTime.now(),
        ));

    final container = ProviderContainer(
      overrides: [
        transferServiceProvider.overrideWithValue(mockService),
      ],
    );
    addTearDown(container.dispose);

    final result = await container.read(transferProvider.notifier).transfer(
          receiverWalletId: 'some-wallet-id',
          amount: 50000,
          note: 'test',
          idempotencyKey: 'idem-key-123',
        );

    expect(result, isNotNull);
    expect(result!.referenceId, equals('TXN4K2MNPQ'));
    expect(result.referenceId.length, equals(10));
    expect(
        result.referenceId, matches(RegExp(r'^[A-Z0-9]{10}$')));
    expect(result.status, equals('COMPLETED'));
  });

  test('TransferProvider sets error state on failure', () async {
    when(() => mockService.transfer(
          receiverWalletId: any(named: 'receiverWalletId'),
          amount: any(named: 'amount'),
          note: any(named: 'note'),
          idempotencyKey: any(named: 'idempotencyKey'),
        )).thenThrow(Exception('Insufficient balance'));

    final container = ProviderContainer(
      overrides: [
        transferServiceProvider.overrideWithValue(mockService),
      ],
    );
    addTearDown(container.dispose);

    final result = await container.read(transferProvider.notifier).transfer(
          receiverWalletId: 'some-wallet-id',
          amount: 50000,
          note: null,
          idempotencyKey: 'idem-key-456',
        );

    expect(result, isNull);
    expect(container.read(transferProvider).hasError, isTrue);
  });
}
