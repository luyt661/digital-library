import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import '../../catalog/presentation/book_card.dart';
import '../../library/presentation/library_controller.dart';

class MemberHomeScreen extends StatelessWidget {
  const MemberHomeScreen({
    super.key,
    required this.controller,
    required this.memberName,
    required this.onExplore,
    this.onMyLibrary,
  });

  final LibraryController controller;
  final String memberName;
  final VoidCallback onExplore;
  final VoidCallback? onMyLibrary;

  @override
  Widget build(BuildContext context) {
    final firstName = memberName.trim().split(' ').first;
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 100),
      children: [
        _Hero(
          firstName: firstName,
          onExplore: onExplore,
          onMyLibrary: onMyLibrary,
        ),
        const SizedBox(height: 28),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            MetricTile(
              icon: Icons.menu_book_outlined,
              label: 'Books borrowed',
              value: '${controller.activeLoans}',
              color: AppColors.navy,
            ),
            MetricTile(
              icon: Icons.auto_stories_outlined,
              label: 'Currently reading',
              value: '${controller.activeLoans}',
              color: AppColors.blue,
            ),
            MetricTile(
              icon: Icons.schedule,
              label: 'Overdue items',
              value: '${controller.overdueLoans}',
              color: AppColors.coral,
            ),
            MetricTile(
              icon: Icons.notifications_none,
              label: 'New updates',
              value: '${controller.unreadNotifications}',
              color: AppColors.success,
            ),
          ],
        ),
        const SizedBox(height: 34),
        const SectionHeading(
          title: 'Trending Scholar Titles',
          subtitle: 'What your peers are reading this week.',
        ),
        const SizedBox(height: 18),
        SizedBox(
          height: 272,
          child: controller.books.isEmpty
              ? const AppStateView(
                  icon: Icons.menu_book,
                  title: 'The shelves are quiet',
                  message: 'Books from Docker will appear here.',
                )
              : ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: controller.books.take(8).length,
                  separatorBuilder: (_, __) => const SizedBox(width: 18),
                  itemBuilder: (context, index) {
                    final book = controller.books[index];
                    return BookCard(
                      book: book,
                      author: controller.authorNames[book.authorId] ??
                          'Author #${book.authorId}',
                    );
                  },
                ),
        ),
        const SizedBox(height: 34),
        LayoutBuilder(
          builder: (context, constraints) {
            final collection = Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SectionHeading(
                  title: 'Academic Domains',
                  subtitle: 'Browse the collection by subject.',
                ),
                const SizedBox(height: 16),
                _CategoryGrid(controller: controller),
                const SizedBox(height: 34),
                const SectionHeading(
                  title: 'Latest Arrivals',
                  subtitle: 'Recently added records in the catalog.',
                ),
                const SizedBox(height: 18),
                SizedBox(
                  height: 272,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: controller.books.reversed.take(5).length,
                    separatorBuilder: (_, __) => const SizedBox(width: 18),
                    itemBuilder: (context, index) {
                      final book = controller.books.reversed.toList()[index];
                      return BookCard(
                        book: book,
                        author: controller.authorNames[book.authorId] ??
                            'Author #${book.authorId}',
                      );
                    },
                  ),
                ),
              ],
            );
            final reminders = _DueReminders(controller: controller);
            if (constraints.maxWidth < 850) {
              return Column(
                children: [
                  collection,
                  const SizedBox(height: 34),
                  reminders,
                ],
              );
            }
            return Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(flex: 2, child: collection),
                const SizedBox(width: 28),
                SizedBox(width: 320, child: reminders),
              ],
            );
          },
        ),
      ],
    );
  }
}

class _Hero extends StatelessWidget {
  const _Hero({
    required this.firstName,
    required this.onExplore,
    required this.onMyLibrary,
  });

  final String firstName;
  final VoidCallback onExplore;
  final VoidCallback? onMyLibrary;

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: const BoxConstraints(minHeight: 255),
      decoration: BoxDecoration(
        color: AppColors.primary,
        borderRadius: BorderRadius.circular(28),
      ),
      clipBehavior: Clip.antiAlias,
      child: LayoutBuilder(
        builder: (context, constraints) {
          final wide = constraints.maxWidth >= 700;
          final copy = Padding(
            padding: EdgeInsets.all(wide ? 34 : 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  'Welcome back, $firstName!',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: wide ? 28 : 23,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 10),
                const Text(
                  'Continue your intellectual journey. Discover your next '
                  'favorite book from our curated scholarly archives.',
                  style: TextStyle(
                    color: Color(0xFFD7E4F3),
                    height: 1.5,
                    fontSize: 13,
                  ),
                ),
                const SizedBox(height: 22),
                Wrap(
                  spacing: 12,
                  runSpacing: 10,
                  children: [
                    FilledButton.icon(
                      onPressed: onExplore,
                      style: FilledButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: AppColors.primary,
                      ),
                      icon: const Icon(Icons.explore_outlined, size: 18),
                      label: const Text('Explore Catalog'),
                    ),
                    OutlinedButton.icon(
                      onPressed: onMyLibrary,
                      style: OutlinedButton.styleFrom(
                        foregroundColor: Colors.white,
                        side: const BorderSide(color: Color(0x66FFFFFF)),
                      ),
                      icon: const Icon(Icons.auto_stories_outlined, size: 18),
                      label: const Text('My Library'),
                    ),
                  ],
                ),
              ],
            ),
          );
          final image = ColorFiltered(
            colorFilter: const ColorFilter.mode(
              AppColors.primary,
              BlendMode.color,
            ),
            child: Image.asset(
              'assets/images/library-hero.png',
              fit: BoxFit.cover,
              alignment: Alignment.centerRight,
            ),
          );
          return wide
              ? Row(
                  children: [
                    Expanded(flex: 6, child: copy),
                    Expanded(
                        flex: 5, child: SizedBox(height: 255, child: image)),
                  ],
                )
              : Column(
                  children: [
                    copy,
                    SizedBox(height: 180, width: double.infinity, child: image),
                  ],
                );
        },
      ),
    );
  }
}

class _CategoryGrid extends StatelessWidget {
  const _CategoryGrid({required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final itemWidth = constraints.maxWidth < 520
            ? (constraints.maxWidth - 10) / 2
            : (constraints.maxWidth - 20) / 3;
        return Wrap(
          spacing: 10,
          runSpacing: 10,
          children: [
            for (final category in controller.categories)
              Container(
                width: itemWidth,
                constraints: const BoxConstraints(minHeight: 78),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  border: Border.all(color: AppColors.border),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  children: [
                    const CircleAvatar(
                      radius: 19,
                      backgroundColor: AppColors.blueSoft,
                      child: Icon(
                        Icons.school_outlined,
                        color: AppColors.primary,
                        size: 20,
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            category.name,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.titleMedium,
                          ),
                          Text(
                            '${controller.books.where((book) => book.categoryId == category.id).length} books',
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
          ],
        );
      },
    );
  }
}

class _DueReminders extends StatelessWidget {
  const _DueReminders({required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    final items = controller.loans
        .expand((loan) => loan.items)
        .where((item) => item.status != 'RETURNED')
        .toList()
      ..sort((a, b) {
        if (a.dueAt == null) return 1;
        if (b.dueAt == null) return -1;
        return a.dueAt!.compareTo(b.dueAt!);
      });
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    'Due Reminders',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                ),
                const Icon(Icons.event_note_outlined, color: AppColors.primary),
              ],
            ),
            const SizedBox(height: 18),
            if (items.isEmpty)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 28),
                child: Center(
                  child: Column(
                    children: [
                      Icon(Icons.task_alt, color: AppColors.success),
                      SizedBox(height: 8),
                      Text('No active due dates'),
                    ],
                  ),
                ),
              )
            else
              for (final item in items.take(3)) ...[
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: item.isOverdue
                        ? AppColors.coral.withOpacity(.06)
                        : AppColors.mutedSurface.withOpacity(.55),
                    border: Border.all(
                      color: item.isOverdue
                          ? AppColors.coral.withOpacity(.25)
                          : AppColors.border,
                    ),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        item.isOverdue
                            ? Icons.error_outline
                            : Icons.schedule_outlined,
                        color: item.isOverdue
                            ? AppColors.coral
                            : AppColors.primary,
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              controller.booksById[item.bookId]?.title ??
                                  'Book #${item.bookId}',
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style:
                                  const TextStyle(fontWeight: FontWeight.w700),
                            ),
                            Text(
                              item.isOverdue
                                  ? 'Overdue'
                                  : item.dueAt == null
                                      ? 'Due date unavailable'
                                      : 'Due ${_date(item.dueAt!)}',
                              style: TextStyle(
                                color: item.isOverdue
                                    ? AppColors.coral
                                    : AppColors.muted,
                                fontSize: 11,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 10),
              ],
          ],
        ),
      ),
    );
  }

  static String _date(DateTime value) =>
      '${value.day.toString().padLeft(2, '0')}/'
      '${value.month.toString().padLeft(2, '0')}/${value.year}';
}
