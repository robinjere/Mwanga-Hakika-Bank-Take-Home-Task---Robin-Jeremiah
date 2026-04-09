import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:uuid/uuid.dart';
import '../../auth/providers/auth_provider.dart';
import '../../wallet/providers/wallet_provider.dart';
import '../data/topup_service.dart';

final _topUpServiceProvider = Provider<TopUpService>((ref) {
  return TopUpService(ref.watch(apiClientProvider));
});

class TopUpRequestScreen extends ConsumerStatefulWidget {
  const TopUpRequestScreen({super.key});

  @override
  ConsumerState<TopUpRequestScreen> createState() =>
      _TopUpRequestScreenState();
}

class _TopUpRequestScreenState extends ConsumerState<TopUpRequestScreen> {
  final _formKey = GlobalKey<FormState>();
  final _amountCtrl = TextEditingController();
  final _noteCtrl = TextEditingController();
  bool _isLoading = false;

  @override
  void dispose() {
    _amountCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    final walletAsync = ref.read(walletProvider);
    final wallet = walletAsync.valueOrNull;
    if (wallet == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Wallet not loaded. Please try again.')),
      );
      return;
    }

    setState(() => _isLoading = true);
    try {
      final service = ref.read(_topUpServiceProvider);
      final result = await service.requestTopUp(
        walletId: wallet.id,
        amount: double.parse(_amountCtrl.text.replaceAll(',', '')),
        currency: wallet.currency,
        referenceNote: _noteCtrl.text.trim().isEmpty
            ? null
            : _noteCtrl.text.trim(),
        idempotencyKey: const Uuid().v4(),
      );

      if (!mounted) return;
      await showDialog<void>(
        context: context,
        builder: (_) => AlertDialog(
          title: const Text('Top-Up Request Submitted'),
          content: Text(
            'Your request has been submitted.\n'
            'ID: ${result['id'] ?? 'N/A'}\n'
            'Status: ${result['status'] ?? 'PENDING'}\n\n'
            'An admin will approve your top-up shortly.',
          ),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.pop(context);
                context.go('/dashboard');
              },
              child: const Text('OK'),
            ),
          ],
        ),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
            content: Text(e.toString()),
            backgroundColor: Colors.red.shade700),
      );
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Top Up Request'),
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
              const Text(
                'Request a wallet top-up. An admin will review and approve your request.',
                style: TextStyle(color: Colors.grey),
              ),
              const SizedBox(height: 24),
              const Text('Amount (TZS)',
                  style: TextStyle(fontWeight: FontWeight.w500)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _amountCtrl,
                keyboardType:
                    const TextInputType.numberWithOptions(decimal: true),
                decoration: const InputDecoration(
                  hintText: 'e.g. 100000',
                  prefixIcon: Icon(Icons.attach_money),
                  border: OutlineInputBorder(),
                ),
                validator: (v) {
                  if (v == null || v.isEmpty) return 'Amount is required';
                  final n = double.tryParse(v.replaceAll(',', ''));
                  if (n == null || n <= 0) return 'Enter a valid amount';
                  return null;
                },
              ),
              const SizedBox(height: 20),
              const Text('Reference Note (optional)',
                  style: TextStyle(fontWeight: FontWeight.w500)),
              const SizedBox(height: 8),
              TextFormField(
                controller: _noteCtrl,
                maxLength: 200,
                decoration: const InputDecoration(
                  hintText: 'e.g. Bank deposit reference 12345',
                  prefixIcon: Icon(Icons.note_outlined),
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 32),
              SizedBox(
                width: double.infinity,
                height: 50,
                child: ElevatedButton.icon(
                  onPressed: _isLoading ? null : _submit,
                  icon: _isLoading
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(
                              strokeWidth: 2, color: Colors.white))
                      : const Icon(Icons.add_card),
                  label: Text(_isLoading ? 'Submitting…' : 'Submit Request'),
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
