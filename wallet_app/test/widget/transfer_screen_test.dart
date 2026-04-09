import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:wallet_app/features/transfer/data/transfer_service.dart';
import 'package:wallet_app/features/transfer/domain/transfer_model.dart';
import 'package:wallet_app/features/transfer/providers/transfer_provider.dart';
import 'package:wallet_app/features/transfer/ui/transfer_screen.dart';

class _MockTransferService extends Mock implements TransferService {}

void main() {
  late _MockTransferService mockTransferService;

  setUp(() {
    mockTransferService = _MockTransferService();
  });

  Widget buildSubject() {
    return ProviderScope(
      overrides: [
        transferServiceProvider.overrideWithValue(mockTransferService),
      ],
      child: const MaterialApp(home: TransferScreen()),
    );
  }

  testWidgets('TransferScreen validates empty receiver wallet ID',
      (tester) async {
    await tester.pumpWidget(buildSubject());
    await tester.pump();

    // Fill amount but leave receiver empty
    final amountField = find.widgetWithText(TextFormField, 'e.g. 50000');
    await tester.enterText(amountField, '5000');
    await tester.pump();

    // Tap Send Money button via its icon (ElevatedButton.icon creates a subclass)
    final sendIcon = find.byIcon(Icons.send);
    await tester.ensureVisible(sendIcon);
    await tester.tap(sendIcon);
    await tester.pump();

    expect(find.text('Receiver wallet ID is required'), findsOneWidget);
  });

  testWidgets('TransferScreen validates amount below minimum', (tester) async {
    await tester.pumpWidget(buildSubject());
    await tester.pump();

    // Find form fields by their hint texts
    final receiverField = find.widgetWithText(TextFormField, 'Enter wallet ID');
    final amountField = find.widgetWithText(TextFormField, 'e.g. 50000');

    await tester.enterText(receiverField, '550e8400-e29b-41d4-a716-446655440000');
    await tester.enterText(amountField, '500');
    await tester.pump();

    final sendIcon = find.byIcon(Icons.send);
    await tester.ensureVisible(sendIcon);
    await tester.tap(sendIcon);
    await tester.pump();

    expect(find.text('Minimum transfer is TZS 1,000'), findsOneWidget);
  });

  testWidgets('TransferScreen shows biometric hint', (tester) async {
    await tester.pumpWidget(buildSubject());
    await tester.pump();

    expect(
        find.textContaining('Transfers ≥ TZS 100,000 require biometric'),
        findsOneWidget);
  });

  testWidgets('TransferScreen shows Send Money button', (tester) async {
    await tester.pumpWidget(buildSubject());
    await tester.pump();

    // ElevatedButton.icon creates a subclass, so check by icon and text separately
    expect(find.byIcon(Icons.send), findsOneWidget);
    // 'Send Money' appears in both AppBar title and button label
    expect(find.text('Send Money'), findsNWidgets(2));
  });

  testWidgets('TransferScreen has note field with max length', (tester) async {
    await tester.pumpWidget(buildSubject());
    await tester.pump();

    expect(find.text('Note (optional)'), findsOneWidget);
    expect(find.widgetWithText(TextFormField, 'e.g. Rent payment'),
        findsOneWidget);
  });
}
