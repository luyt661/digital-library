import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import '../../catalog/presentation/book_cover.dart';
import '../../library/domain/library_models.dart';
import '../../library/presentation/library_controller.dart';

class MyLibraryScreen extends StatelessWidget {
  const MyLibraryScreen({super.key, required this.controller});

  final LibraryController controller;

  String _date(DateTime? value) {
    if (value == null) return 'No due date';
    return '${value.day.toString().padLeft(2, '0')}/'
        '${value.month.toString().padLeft(2, '0')}/${value.year}';
  }

  @override
  Widget build(BuildContext context) {
    final entries = <(Loan, LoanItem)>[
      for (final loan in controller.loans)
        for (final item in loan.items) (loan, item),
    ];
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 110),
      children: [
        const SectionHeading(
          title: 'My library',
          subtitle: 'Your current and previous loans from the library.',
        ),
        const SizedBox(height: 20),
        if (entries.isEmpty)
          const AppStateView(
            icon: Icons.auto_stories_outlined,
            title: 'No borrowed books yet',
            message: 'Your active loans will appear here after checkout.',
          )
        else
          for (final entry in entries) ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    if (controller.booksById[entry.$2.bookId] != null)
                      BookCover(
                        book: controller.booksById[entry.$2.bookId]!,
                        width: 58,
                        height: 82,
                      ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            controller.booksById[entry.$2.bookId]?.title ??
                                'Book #${entry.$2.bookId}',
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          const SizedBox(height: 5),
                          Text(
                            'Due ${_date(entry.$2.dueAt)} • '
                            '${entry.$2.status.toLowerCase()}',
                            style: TextStyle(
                              color: entry.$2.isOverdue
                                  ? AppColors.coral
                                  : AppColors.muted,
                              fontSize: 12,
                            ),
                          ),
                          Text(
                            'Renewed ${entry.$2.renewalCount} time(s)',
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                    OutlinedButton(
                      onPressed: entry.$2.status == 'RETURNED'
                          ? null
                          : () async {
                              try {
                                await controller.renew(
                                    entry.$1.id, entry.$2.id);
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                        content: Text('Loan renewed.')),
                                  );
                                }
                              } catch (error) {
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(content: Text(error.toString())),
                                  );
                                }
                              }
                            },
                      child: const Text('Renew'),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
          ],
      ],
    );
  }
}

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key, required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 110),
      children: [
        const SectionHeading(
          title: 'Notifications',
          subtitle: 'Due dates, library notices, and account updates.',
        ),
        const SizedBox(height: 20),
        if (controller.notifications.isEmpty)
          const AppStateView(
            icon: Icons.notifications_none,
            title: 'You are all caught up',
            message: 'New library updates will appear here.',
          )
        else
          for (final item in controller.notifications) ...[
            Card(
              child: ListTile(
                contentPadding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                leading: CircleAvatar(
                  backgroundColor: item.isUnread
                      ? AppColors.blueSoft
                      : const Color(0xFFF0F2F5),
                  child: Icon(
                    Icons.notifications_outlined,
                    color: item.isUnread ? AppColors.blue : AppColors.muted,
                  ),
                ),
                title: Text(item.title),
                subtitle: Text(item.message),
                trailing: item.isUnread
                    ? IconButton(
                        tooltip: 'Mark as read',
                        onPressed: () => controller.markRead(item.id),
                        icon: const Icon(Icons.done),
                      )
                    : const Icon(Icons.done_all,
                        color: AppColors.success, size: 20),
              ),
            ),
            const SizedBox(height: 10),
          ],
      ],
    );
  }
}
