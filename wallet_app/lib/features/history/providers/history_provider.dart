import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../auth/providers/auth_provider.dart';
import '../data/history_service.dart';
import '../domain/transaction_model.dart';

final historyServiceProvider = Provider<HistoryService>((ref) {
  return HistoryService(ref.watch(apiClientProvider));
});

class HistoryNotifier extends StateNotifier<AsyncValue<List<TransactionModel>>> {
  final HistoryService _service;
  int _page = 0;
  bool _hasMore = true;

  HistoryNotifier(this._service) : super(const AsyncValue.loading()) {
    loadMore();
  }

  Future<void> loadMore() async {
    if (!_hasMore) return;
    try {
      final result = await _service.getTransactions(page: _page);
      final existing =
          state.valueOrNull ?? [];
      state = AsyncValue.data([...existing, ...result.content]);
      _hasMore = _page + 1 < result.totalPages;
      _page++;
    } catch (e, st) {
      if (state is! AsyncData) {
        state = AsyncValue.error(e, st);
      }
    }
  }

  Future<void> refresh() async {
    _page = 0;
    _hasMore = true;
    state = const AsyncValue.loading();
    await loadMore();
  }
}

final historyProvider = StateNotifierProvider.autoDispose<HistoryNotifier,
    AsyncValue<List<TransactionModel>>>((ref) {
  return HistoryNotifier(ref.watch(historyServiceProvider));
});
