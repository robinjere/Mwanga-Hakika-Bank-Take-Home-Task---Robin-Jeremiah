import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wallet_app/features/auth/data/auth_service.dart';
import 'package:wallet_app/features/auth/providers/auth_provider.dart';
import 'package:wallet_app/features/auth/ui/login_screen.dart';

class _MockAuthService extends Mock implements AuthService {}

void main() {
  testWidgets('LoginScreen shows error SnackBar on invalid credentials',
      (tester) async {
    final mockAuth = _MockAuthService();
    when(() => mockAuth.login(any(), any()))
        .thenThrow(Exception('Invalid credentials'));

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          authServiceProvider.overrideWithValue(mockAuth),
        ],
        child: const MaterialApp(home: LoginScreen()),
      ),
    );

    await tester.enterText(find.byKey(const Key('email')), 'bad@test.com');
    await tester.enterText(find.byKey(const Key('password')), 'wrongpass');
    await tester.tap(find.byKey(const Key('loginButton')));
    await tester.pumpAndSettle();

    expect(find.text('Invalid credentials'), findsOneWidget);
  });

  testWidgets('LoginScreen validates empty fields', (tester) async {
    final mockAuth = _MockAuthService();

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          authServiceProvider.overrideWithValue(mockAuth),
        ],
        child: const MaterialApp(home: LoginScreen()),
      ),
    );

    await tester.tap(find.byKey(const Key('loginButton')));
    await tester.pump();

    expect(find.text('Email is required'), findsOneWidget);
    expect(find.text('Password is required'), findsOneWidget);
  });
}
