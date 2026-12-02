import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import '../../library/presentation/library_controller.dart';

class AdminMembersScreen extends StatefulWidget {
  const AdminMembersScreen({super.key, required this.controller});

  final LibraryController controller;

  @override
  State<AdminMembersScreen> createState() => _AdminMembersScreenState();
}

class _AdminMembersScreenState extends State<AdminMembersScreen> {
  String query = '';

  @override
  Widget build(BuildContext context) {
    final members = widget.controller.members.where((member) {
      final value = query.toLowerCase();
      return member.fullName.toLowerCase().contains(value) ||
          member.email.toLowerCase().contains(value) ||
          member.membershipNumber.toLowerCase().contains(value);
    }).toList();
    return ListView(
      padding: const EdgeInsets.fromLTRB(22, 24, 22, 100),
      children: [
        const SectionHeading(
          title: 'Borrowers',
          subtitle: 'Member accounts returned by the admin service.',
        ),
        const SizedBox(height: 18),
        TextField(
          onChanged: (value) => setState(() => query = value),
          decoration: const InputDecoration(
            hintText: 'Search name, email, or membership number',
            prefixIcon: Icon(Icons.search),
          ),
        ),
        const SizedBox(height: 18),
        if (members.isEmpty)
          const AppStateView(
            icon: Icons.group_outlined,
            title: 'No members to show',
            message:
                'Only ADMIN accounts can read the member administration API.',
          )
        else
          Card(
            child: Column(
              children: [
                for (var index = 0; index < members.length; index++) ...[
                  ListTile(
                    contentPadding:
                        const EdgeInsets.symmetric(horizontal: 18, vertical: 8),
                    leading: CircleAvatar(
                      backgroundColor: AppColors.blueSoft,
                      child: Text(
                        members[index].fullName.isEmpty
                            ? '?'
                            : members[index].fullName[0],
                        style: const TextStyle(
                          color: AppColors.blue,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    title: Text(members[index].fullName),
                    subtitle: Text(
                      '${members[index].email}\n'
                      '${members[index].membershipNumber}',
                    ),
                    isThreeLine: true,
                    trailing: SizedBox(
                      width: 92,
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            members[index].role,
                            style: const TextStyle(
                              color: AppColors.navy,
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          Text(
                            members[index].status,
                            style: const TextStyle(
                              color: AppColors.success,
                              fontSize: 10,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (index < members.length - 1) const Divider(height: 1),
                ],
              ],
            ),
          ),
      ],
    );
  }
}

class AdminLoansScreen extends StatelessWidget {
  const AdminLoansScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const AppStateView(
      icon: Icons.pending_actions_outlined,
      title: 'Borrow requests unavailable',
      message:
          'The backend does not expose an admin request queue yet. Member loan '
          'history remains available through member-scoped endpoints.',
    );
  }
}

class AdminAnalyticsScreen extends StatelessWidget {
  const AdminAnalyticsScreen({super.key, required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    final activeMembers =
        controller.members.where((member) => member.status == 'ACTIVE').length;
    return ListView(
      padding: const EdgeInsets.fromLTRB(22, 24, 22, 100),
      children: [
        const SectionHeading(
          title: 'Analytics',
          subtitle: 'Live totals derived from catalog and member APIs.',
        ),
        const SizedBox(height: 20),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [
            MetricTile(
              icon: Icons.menu_book_outlined,
              label: 'Catalog records',
              value: '${controller.books.length}',
              color: AppColors.primary,
            ),
            MetricTile(
              icon: Icons.category_outlined,
              label: 'Categories',
              value: '${controller.categories.length}',
              color: AppColors.secondaryForeground,
            ),
            MetricTile(
              icon: Icons.group_outlined,
              label: 'Active members',
              value: '$activeMembers',
              color: AppColors.success,
            ),
          ],
        ),
        const SizedBox(height: 20),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Catalog distribution',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 18),
                if (controller.categories.isEmpty)
                  Text(
                    'No category data available.',
                    style: Theme.of(context).textTheme.bodySmall,
                  )
                else
                  for (final category in controller.categories) ...[
                    Row(
                      children: [
                        Expanded(child: Text(category.name)),
                        Text(
                          '${controller.books.where((book) => book.categoryId == category.id).length}',
                          style: const TextStyle(fontWeight: FontWeight.w700),
                        ),
                      ],
                    ),
                    const Divider(height: 22),
                  ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class AdminSettingsScreen extends StatelessWidget {
  const AdminSettingsScreen({super.key, required this.controller});

  final LibraryController controller;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(22, 24, 22, 100),
      children: [
        const SectionHeading(
          title: 'Settings',
          subtitle: 'Fine policy and library service configuration.',
        ),
        const SizedBox(height: 20),
        Text('Fine policies', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 12),
        if (controller.finePolicies.isEmpty)
          const AppStateView(
            icon: Icons.policy_outlined,
            title: 'No policies available',
            message: 'Fine policies from the backend will appear here.',
          )
        else
          for (final policy in controller.finePolicies) ...[
            Card(
              child: ListTile(
                leading:
                    const Icon(Icons.policy_outlined, color: AppColors.blue),
                title: Text(policy.name),
                subtitle: Text(
                  'Daily rate: ${policy.dailyRate.toStringAsFixed(2)} • '
                  'Grace period: ${policy.graceDays} day(s)',
                ),
                trailing: Icon(
                  policy.active ? Icons.check_circle : Icons.pause_circle,
                  color: policy.active ? AppColors.success : AppColors.muted,
                ),
              ),
            ),
            const SizedBox(height: 10),
          ],
        const SizedBox(height: 20),
        const Card(
          child: Column(
            children: [
              ListTile(
                leading: Icon(Icons.dns_outlined),
                title: Text('API Gateway'),
                subtitle: Text('http://localhost:8080'),
                trailing: Icon(Icons.check_circle, color: AppColors.success),
              ),
              Divider(height: 1),
              ListTile(
                leading: Icon(Icons.storage_outlined),
                title: Text('Docker databases'),
                subtitle: Text('Data is loaded through backend services'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
