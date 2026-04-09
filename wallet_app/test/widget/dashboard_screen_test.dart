import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wallet_app/features/wallet/data/wallet_service.dart';
import 'package:wallet_app/features/wallet/domain/wallet_model.dart';
import 'package:wallet_app/features/wallet/providers/wallet_provider.dart';
import 'package:wallet_app/features/wallet/ui/dashboard_screen.dart';
import 'package:wallet_app/features/auth/providers/auth_provider.dart';

class _MockWalletService extends Mock implements WalletService {}

void main() {
  late _MockWalletService mockWalletService;

  setUp(() {
    mockWalletService = _MockWalletService();
  });

  Widget buildSubject({List<Override> overrides = const []}) {
    return ProviderScope(
      overrides: [
        walletServiceProvider.overrideWithValue(mockWalletService),
        ...overrides,
      ],
      child: const MaterialApp(home: DashboardScreen()),
    );
  }

  testWidgets('DashboardScreen shows loading indicator initially',
      (tester) async {
    final completer = Completer<WalletModel>();
    when(() => mockWalletService.getMyWallet()).thenAnswer(
      (_) => completer.future,
    );

    await tester.pumpWidget(buildSubject());

    expect(find.byType(CircularProgressIndicator), findsOneWidget);

    // Complete to avoid pending timer
    completer.complete(WalletModel(
      id: '550e8400-e29b-41d4-a716-446655440000',
      balance: 100000,
      currency: 'TZS',
      status: 'ACTIVE',
      ownerName: 'Alice',
      createdAt: DateTime.now(),
    ));
    await tester.pumpAndSettle();
  });

  testWidgets('DashboardScreen shows wallet balance on success',
      (tester) async {
    when(() => mockWalletService.getMyWallet()).thenAnswer(
      (_) async => WalletModel(
        id: '550e8400-e29b-41d4-a716-446655440000',
        balance: 100000,
        currency: 'TZS',
        status: 'ACTIVE',
        ownerName: 'Alice Mwangi',
        createdAt: DateTime(2026, 4, 1),
      ),
    );

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    expect(find.textContaining('100'), findsWidgets);
    expect(find.text('Alice Mwangi'), findsOneWidget);
    expect(find.text('ACTIVE'), findsOneWidget);
  });

  testWidgets('DashboardScreen shows error card on failure', (tester) async {
    when(() => mockWalletService.getMyWallet())
        .thenThrow(Exception('Network error'));

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    expect(find.byIcon(Icons.error_outline), findsOneWidget);
    expect(find.textContaining('Network error'), findsOneWidget);
  });

  testWidgets('DashboardScreen shows quick action buttons', (tester) async {
    when(() => mockWalletService.getMyWallet()).thenAnswer(
      (_) async => WalletModel(
        id: '550e8400-e29b-41d4-a716-446655440000',
        balance: 0,
        currency: 'TZS',
        status: 'ACTIVE',
        ownerName: 'Test',
        createdAt: DateTime.now(),
      ),
    );

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    expect(find.text('Transfer'), findsOneWidget);
    expect(find.text('Top Up'), findsOneWidget);
    expect(find.text('History'), findsOneWidget);
  });
}
