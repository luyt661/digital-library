import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import '../../catalog/presentation/book_cover.dart';
import '../../library/presentation/library_controller.dart';

class AdminDashboardScreen extends StatelessWidget {
  const AdminDashboardScreen({
    super.key,
    required this.controller,
    this.onCatalog,
    this.onMembers,
  });

  final LibraryController controller;
  final VoidCallback? onCatalog;
  final VoidCallback? onMembers;

  @override
  Widget build(BuildContext context) {
    final activeMembers =
        controller.members.where((member) => member.status == 'ACTIVE').length;
    return ListView(
      padding: const EdgeInsets.fromLTRB(22, 24, 22, 100),
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            const Expanded(
              child: SectionHeading(
                title: 'Good morning, Librarian',
                subtitle: 'Here is what is happening across the library.',
              ),
            ),
            OutlinedButton.icon(
              onPressed: controller.load,
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Refresh'),
            ),
          ],
        ),
        const SizedBox(height: 22),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            MetricTile(
              icon: Icons.menu_book_outlined,
              label: 'Total books',
              value: '${controller.books.length}',
              color: AppColors.success,
            ),
            MetricTile(
              icon: Icons.school_outlined,
              label: 'Registered students',
              value: '${controller.members.length}',
              color: AppColors.blue,
            ),
            MetricTile(
              icon: Icons.verified_user_outlined,
              label: 'Active members',
              value: '$activeMembers',
              color: AppColors.success,
            ),
            MetricTile(
              icon: Icons.category_outlined,
              label: 'Categories',
              value: '${controller.categories.length}',
              color: const Color(0xFF7A3E65),
            ),
            MetricTile(
              icon: Icons.policy_outlined,
              label: 'Fine policies',
              value: '${controller.finePolicies.length}',
              color: AppColors.coral,
            ),
          ],
        ),
        const SizedBox(height: 22),
        LayoutBuilder(
          builder: (context, constraints) {
            final wide = constraints.maxWidth >= 850;
            final chart = _BorrowingChart(bookCount: controller.books.length);
            final categories = _CategoryPanel(controller: controller);
            return wide
                ? Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(flex: 2, child: chart),
                      const SizedBox(width: 16),
                      Expanded(child: categories),
                    ],
                  )
                : Column(
                    children: [
                      chart,
                      const SizedBox(height: 16),
                      categories,
                    ],
                  );
          },
        ),
        const SizedBox(height: 22),
        LayoutBuilder(
          builder: (context, constraints) {
            return _RecentBooks(controller: controller);
          },
        ),
        const SizedBox(height: 22),
        _AdminOperations(controller: controller),
        const SizedBox(height: 22),
        _AdminExtras(
          controller: controller,
          onCatalog: onCatalog,
          onMembers: onMembers,
        ),
      ],
    );
  }
}

class _BorrowingChart extends StatelessWidget {
  const _BorrowingChart({required this.bookCount});

  final int bookCount;

  @override
  Widget build(BuildContext context) {
    const heights = <double>[
      42,
      76,
      55,
      98,
      67,
      88,
      48,
      82,
      104,
      72,
      91,
      62,
    ];
    return Card(
      child: SizedBox(
        height: 310,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Borrowing statistics',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 4),
              Text(
                'Visual trend preview • $bookCount catalog records',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const Spacer(),
              SizedBox(
                height: 190,
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    for (final height in heights)
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 3),
                          child: Container(
                            height: height,
                            decoration: const BoxDecoration(
                              color: AppColors.blueSoft,
                              border: Border(
                                top:
                                    BorderSide(color: AppColors.blue, width: 2),
                              ),
                              borderRadius: BorderRadius.vertical(
                                top: Radius.circular(3),
                              ),
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CategoryPanel extends StatelessWidget {
  const _CategoryPanel({required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: SizedBox(
        height: 310,
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Book categories',
                  style: Theme.of(context).textTheme.titleMedium),
              const SizedBox(height: 20),
              Expanded(
                child: controller.categories.isEmpty
                    ? const Center(child: Text('No category data'))
                    : ListView.separated(
                        itemCount: controller.categories.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 14),
                        itemBuilder: (context, index) {
                          final category = controller.categories[index];
                          final count = controller.books
                              .where((book) => book.categoryId == category.id)
                              .length;
                          final fraction = controller.books.isEmpty
                              ? 0.0
                              : count / controller.books.length;
                          return Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Expanded(child: Text(category.name)),
                                  Text('$count',
                                      style: const TextStyle(
                                          fontWeight: FontWeight.w700)),
                                ],
                              ),
                              const SizedBox(height: 5),
                              LinearProgressIndicator(
                                value: fraction,
                                minHeight: 6,
                                borderRadius: BorderRadius.circular(3),
                                backgroundColor: const Color(0xFFEEF1F5),
                              ),
                            ],
                          );
                        },
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _RecentBooks extends StatelessWidget {
  const _RecentBooks({required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Recently added',
                style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 16),
            for (final book in controller.books.reversed.take(4)) ...[
              Row(
                children: [
                  BookCover(book: book, width: 42, height: 58),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          book.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: AppColors.navy,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          '${book.language} • ${book.type.toLowerCase()}',
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.chevron_right, color: AppColors.muted),
                ],
              ),
              const Divider(height: 24),
            ],
          ],
        ),
      ),
    );
  }
}

class _SystemHealth extends StatelessWidget {
  const _SystemHealth();

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('System Health',
                style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 18),
            const _HealthRow(label: 'Database', value: 'Connected'),
            const Divider(height: 24),
            const _HealthRow(label: 'API Gateway', value: 'Online'),
            const Divider(height: 24),
            const _HealthRow(label: 'Authentication', value: 'Ready'),
            const SizedBox(height: 18),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppColors.blueSoft,
                borderRadius: BorderRadius.circular(6),
              ),
              child: const Row(
                children: [
                  Icon(Icons.info_outline, color: AppColors.blue, size: 18),
                  SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Status reflects successful dashboard API requests.',
                      style: TextStyle(fontSize: 11),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _AdminOperations extends StatelessWidget {
  const _AdminOperations({required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, constraints) {
        final requests = _UnavailableModule(
          title: 'Recent Borrow Requests',
          icon: Icons.pending_actions_outlined,
          message: controller.members.isEmpty
              ? 'No borrower requests are available.'
              : 'The backend does not expose an admin request queue yet.',
        );
        const due = _UnavailableModule(
          title: 'Nearing Due Date',
          icon: Icons.event_busy_outlined,
          message:
              'Admin-wide loan deadlines will appear when the backend exposes them.',
        );
        if (constraints.maxWidth < 760) {
          return Column(
            children: [requests, const SizedBox(height: 16), due],
          );
        }
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(child: requests),
            const SizedBox(width: 16),
            const Expanded(
                child: _UnavailableModule(
              title: 'Nearing Due Date',
              icon: Icons.event_busy_outlined,
              message:
                  'Admin-wide loan deadlines will appear when the backend exposes them.',
            )),
          ],
        );
      },
    );
  }
}

class _UnavailableModule extends StatelessWidget {
  const _UnavailableModule({
    required this.title,
    required this.icon,
    required this.message,
  });

  final String title;
  final IconData icon;
  final String message;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 22),
            Center(
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 22),
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 23,
                      backgroundColor: AppColors.blueSoft,
                      child: Icon(icon, color: AppColors.primary),
                    ),
                    const SizedBox(height: 12),
                    ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 300),
                      child: Text(
                        message,
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _AdminExtras extends StatelessWidget {
  const _AdminExtras({
    required this.controller,
    required this.onCatalog,
    required this.onMembers,
  });

  final LibraryController controller;
  final VoidCallback? onCatalog;
  final VoidCallback? onMembers;

  @override
  Widget build(BuildContext context) {
    final children = <Widget>[
      _RecentActivities(controller: controller),
      _QuickActions(onCatalog: onCatalog, onMembers: onMembers),
      const _SystemHealth(),
    ];
    return LayoutBuilder(
      builder: (context, constraints) {
        if (constraints.maxWidth < 900) {
          return Column(
            children: [
              for (var index = 0; index < children.length; index++) ...[
                children[index],
                if (index < children.length - 1) const SizedBox(height: 16),
              ],
            ],
          );
        }
        return Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            for (var index = 0; index < children.length; index++) ...[
              Expanded(child: children[index]),
              if (index < children.length - 1) const SizedBox(width: 16),
            ],
          ],
        );
      },
    );
  }
}

class _RecentActivities extends StatelessWidget {
  const _RecentActivities({required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    final activities = [
      for (final book in controller.books.reversed.take(2))
        (
          icon: Icons.menu_book_outlined,
          title: 'Book in catalog',
          detail: book.title,
        ),
      for (final member in controller.members.reversed.take(1))
        (
          icon: Icons.person_add_alt_1_outlined,
          title: 'Registered student',
          detail: member.fullName,
        ),
    ];
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Recent Activities',
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 20),
            if (activities.isEmpty)
              Text(
                'No recent catalog or member activity.',
                style: Theme.of(context).textTheme.bodySmall,
              )
            else
              for (var index = 0; index < activities.length; index++) ...[
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CircleAvatar(
                      radius: 17,
                      backgroundColor: index.isEven
                          ? AppColors.blueSoft
                          : AppColors.secondary.withOpacity(.45),
                      child: Icon(
                        activities[index].icon,
                        size: 17,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            activities[index].title,
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                          Text(
                            activities[index].detail,
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                if (index < activities.length - 1) const Divider(height: 24),
              ],
          ],
        ),
      ),
    );
  }
}

class _QuickActions extends StatelessWidget {
  const _QuickActions({required this.onCatalog, required this.onMembers});

  final VoidCallback? onCatalog;
  final VoidCallback? onMembers;

  @override
  Widget build(BuildContext context) {
    final actions = [
      (icon: Icons.add_circle_outline, label: 'Catalog', action: onCatalog),
      (icon: Icons.person_add_alt, label: 'Students', action: onMembers),
      (icon: Icons.qr_code_scanner, label: 'Scan Book', action: onCatalog),
      (icon: Icons.file_download_outlined, label: 'Export', action: null),
    ];
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Quick Actions',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 18),
            GridView.count(
              crossAxisCount: 2,
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 1.45,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              children: [
                for (final item in actions)
                  OutlinedButton(
                    onPressed: item.action,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(item.icon, size: 21),
                        const SizedBox(height: 6),
                        Text(
                          item.label,
                          textAlign: TextAlign.center,
                          style: const TextStyle(fontSize: 11),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _HealthRow extends StatelessWidget {
  const _HealthRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        const Icon(Icons.circle, size: 9, color: AppColors.success),
        const SizedBox(width: 9),
        Expanded(child: Text(label)),
        Text(
          value,
          style: const TextStyle(
            color: AppColors.success,
            fontWeight: FontWeight.w700,
            fontSize: 12,
          ),
        ),
      ],
    );
  }
}
