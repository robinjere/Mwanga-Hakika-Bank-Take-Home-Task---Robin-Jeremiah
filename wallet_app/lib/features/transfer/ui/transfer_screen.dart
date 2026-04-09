import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:local_auth/local_auth.dart';
import 'package:uuid/uuid.dart';
import '../providers/transfer_provider.dart';

class TransferScreen extends ConsumerStatefulWidget {
  const TransferScreen({super.key});

  @override
  ConsumerState<TransferScreen> createState() => _TransferScreenState();
}

class _TransferScreenState extends ConsumerState<TransferScreen> {
  final _formKey = GlobalKey<FormState>();
  final _receiverCtrl = TextEditingController();
  final _amountCtrl = TextEditingController();
  final _noteCtrl = TextEditingController();
  final _localAuth = LocalAuthentication();

  @override
  void dispose() {
    _receiverCtrl.dispose();
    _amountCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  String _formatAmount(double amt) =>
      NumberFormat.currency(locale: 'sw_TZ', symbol: 'TZS ').format(amt);

  String _generateIdempotencyKey() => const Uuid().v4();

  Future<bool> _biometricGate(double amount) async {
    if (amount < 100000) return true;
    try {
      final canCheck = await _localAuth.canCheckBiometrics;
      if (!canCheck) return true; // no biometrics hardware — allow
      return await _localAuth.authenticate(
        localizedReason:
            'Confirm transfer of ${_formatAmount(amount)}',
        options: const AuthenticationOptions(biometricOnly: false),
      );
    } catch (_) {
      return true; // biometric unavailable — allow
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    final amt = double.parse(_amountCtrl.text.replaceAll(',', ''));

    final authenticated = await _biometricGate(amt);
    if (!authenticated) return;

    final idempotencyKey = _generateIdempotencyKey();

    final response = await ref.read(transferProvider.notifier).transfer(
          receiverWalletId: _receiverCtrl.text.trim(),
          amount: amt,
          note: _noteCtrl.text.trim().isEmpty ? null : _noteCtrl.text.trim(),
          idempotencyKey: idempotencyKey,
        );

    if (!mounted) return;

    if (response != null) {
      await showDialog<void>(
        context: context,
        builder: (_) => AlertDialog(
          title: const Text('Transfer Successful'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Amount: ${_formatAmount(response.amount)}'),
              const SizedBox(height: 8),
              Text(
                'Reference ID: ${response.referenceId}',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 4),
              Text('Status: ${response.status}'),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(context);
                context.go('/history');
              },
              child: const Text('View History'),
            ),
            TextButton(
              onPressed: () {
                Navigator.pop(context);
                context.go('/dashboard');
              },
              child: const Text('Dashboard'),
            ),
          ],
        ),
      );
    } else {
      final err = ref.read(transferProvider).error;
      if (err != null) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(err.toString()),
            backgroundColor: Colors.red.shade700,
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isLoading =
        ref.watch(transferProvider).isLoading;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Send Money'),
        backgroundColor: Colors.indigo,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Receiver Wallet ID',
                  style: TextStyle(fontWeight: FontWeight.w500)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _receiverCtrl,
                decoration: const InputDecoration(
                  hintText: 'Enter wallet ID',
                  prefixIcon: Icon(Icons.person_outline),
                  border: OutlineInputBorder(),
                ),
                validator: (v) {
                  if (v == null || v.trim().isEmpty) {
                    return 'Receiver wallet ID is required';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 20),
              const Text('Amount (TZS)',
                  style: TextStyle(fontWeight: FontWeight.w500)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _amountCtrl,
                keyboardType:
                    const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(
                  hintText: 'e.g. 50000',
                  prefixIcon: Icon(Icons.attach_money),
                  border: OutlineInputBorder(),
                ),
                validator: (v) {
                  if (v == null || v.isEmpty) return 'Amount is required';
                  final n = double.tryParse(v.replaceAll(',', ''));
                  if (n == null || n <= 0) return 'Enter a valid amount';
                  if (n < 1000) return 'Minimum transfer is TZS 1,000';
                  return null;
                },
              ),
              const SizedBox(height: 20),
              const Text('Note (optional)',
                  style: TextStyle(fontWeight: FontWeight.w500)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _noteCtrl,
                maxLength: 200,
                decoration: const InputDecoration(
                  hintText: 'e.g. Rent payment',
                  prefixIcon: Icon(Icons.note_outlined),
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 8),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: Colors.amber.shade50,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.amber.shade200),
                ),
                child: Row(
                  children: [
                    Icon(Icons.fingerprint, color: Colors.amber.shade800,
                        size: 18),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Transfers ≥ TZS 100,000 require biometric verification.',
                        style: TextStyle(
                            fontSize: 12, color: Colors.amber.shade900),
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton.icon(
                  onPressed: isLoading ? null : _submit,
                  icon: isLoading
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(
                              strokeWidth: 2, color: Colors.white))
                      : const Icon(Icons.send),
                  label:
                      Text(isLoading ? 'Processing…' : 'Send Money'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.indigo,
                    foregroundColor: Colors.white,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
