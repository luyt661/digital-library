import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../core/session/session_controller.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import '../../../core/widgets/brand_mark.dart';
import '../../catalog/presentation/catalog_screen.dart';
import '../../library/data/library_repository.dart';
import '../../library/presentation/library_controller.dart';
import 'admin_dashboard_screen.dart';
import 'admin_secondary_screens.dart';

class AdminShell extends StatefulWidget {
  const AdminShell({super.key});

  @override
  State<AdminShell> createState() => _AdminShellState();
}

class _AdminShellState extends State<AdminShell> {
  late final LibraryController _controller;
  int _index = 0;

  static const _labels = [
    'Dashboard',
    'Catalog',
    'Borrowers',
    'Requests',
    'Analytics',
    'Settings',
  ];
  static const _icons = [
    Icons.dashboard_outlined,
    Icons.menu_book_outlined,
    Icons.group_outlined,
    Icons.pending_actions_outlined,
    Icons.analytics_outlined,
    Icons.settings_outlined,
  ];

  @override
  void initState() {
    super.initState();
    final session = context.read<SessionController>();
    _controller = LibraryController(
      repository: context.read<LibraryRepository>(),
      memberId: session.user!.memberId,
      token: session.token!,
      adminMode: true,
    )..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    return ChangeNotifierProvider.value(
      value: _controller,
      child: Consumer<LibraryController>(
        builder: (context, data, _) => LayoutBuilder(
          builder: (context, constraints) {
            final desktop = constraints.maxWidth >= 980;
            final content = data.loading
                ? const Center(child: CircularProgressIndicator())
                : data.error != null
                    ? AppStateView(
                        icon: Icons.cloud_off_outlined,
                        title: 'Dashboard unavailable',
                        message: data.error!,
                        actionLabel: 'Try again',
                        onAction: data.load,
                      )
                    : IndexedStack(
                        index: _index,
                        children: [
                          AdminDashboardScreen(
                            controller: data,
                            onCatalog: () => setState(() => _index = 1),
                            onMembers: () => setState(() => _index = 2),
                          ),
                          CatalogScreen(
                            books: data.books,
                            categories: data.categories,
                            authorNames: data.authorNames,
                          ),
                          AdminMembersScreen(controller: data),
                          const AdminLoansScreen(),
                          AdminAnalyticsScreen(controller: data),
                          AdminSettingsScreen(controller: data),
                        ],
                      );
            return Scaffold(
              backgroundColor: AppColors.canvas,
              appBar: desktop
                  ? null
                  : AppBar(
                      title: Text(_labels[_index]),
                      backgroundColor: Colors.white,
                      surfaceTintColor: Colors.white,
                      actions: [
                        IconButton(
                          tooltip: 'Notifications',
                          onPressed: () {},
                          icon: const Icon(Icons.notifications_none),
                        ),
                      ],
                    ),
              drawer: desktop
                  ? null
                  : Drawer(
                      width: 280,
                      child: _AdminSidebar(
                        selectedIndex: _index,
                        userName: session.user!.fullName,
                        role: session.user!.role,
                        onSelected: (value) {
                          Navigator.pop(context);
                          setState(() => _index = value);
                        },
                        onLogout: session.logout,
                      ),
                    ),
              body: desktop
                  ? Row(
                      children: [
                        _AdminSidebar(
                          selectedIndex: _index,
                          userName: session.user!.fullName,
                          role: session.user!.role,
                          onSelected: (value) => setState(() => _index = value),
                          onLogout: session.logout,
                        ),
                        Expanded(
                          child: Column(
                            children: [
                              _AdminTopBar(
                                title: _labels[_index],
                                onSearch: () => setState(() => _index = 1),
                              ),
                              Expanded(child: content),
                            ],
                          ),
                        ),
                      ],
                    )
                  : content,
            );
          },
        ),
      ),
    );
  }
}

class _AdminSidebar extends StatelessWidget {
  const _AdminSidebar({
    required this.selectedIndex,
    required this.userName,
    required this.role,
    required this.onSelected,
    required this.onLogout,
  });

  final int selectedIndex;
  final String userName;
  final String role;
  final ValueChanged<int> onSelected;
  final VoidCallback onLogout;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 236,
      color: Colors.white,
      padding: const EdgeInsets.fromLTRB(16, 22, 16, 16),
      child: Column(
        children: [
          const Align(
            alignment: Alignment.centerLeft,
            child: BrandMark(compact: true, admin: true),
          ),
          const SizedBox(height: 30),
          for (var index = 0; index < _AdminShellState._labels.length; index++)
            Padding(
              padding: const EdgeInsets.only(bottom: 6),
              child: ListTile(
                selected: selectedIndex == index,
                selectedTileColor: AppColors.blueSoft,
                selectedColor: AppColors.blue,
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(22)),
                leading: Icon(_AdminShellState._icons[index], size: 20),
                title: Text(
                  _AdminShellState._labels[index],
                  style: const TextStyle(
                      fontSize: 13, fontWeight: FontWeight.w600),
                ),
                onTap: () => onSelected(index),
              ),
            ),
          const Spacer(),
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: AppColors.canvas,
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: AppColors.border),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 17,
                      backgroundColor: AppColors.navy,
                      child: Text(
                        userName.isEmpty ? '?' : userName[0],
                        style: const TextStyle(color: Colors.white),
                      ),
                    ),
                    const SizedBox(width: 9),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            userName,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          Text(
                            role,
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: onLogout,
                    icon: const Icon(Icons.logout, size: 18),
                    label: const Text('Logout'),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _AdminTopBar extends StatelessWidget {
  const _AdminTopBar({required this.title, required this.onSearch});

  final String title;
  final VoidCallback onSearch;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 68,
      padding: const EdgeInsets.symmetric(horizontal: 26),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: AppColors.border)),
      ),
      child: Row(
        children: [
          Text(title, style: Theme.of(context).textTheme.titleLarge),
          const Spacer(),
          SizedBox(
            width: 300,
            child: TextField(
              readOnly: true,
              onTap: onSearch,
              decoration: const InputDecoration(
                hintText: 'Search books, authors, or IDs',
                prefixIcon: Icon(Icons.search),
                isDense: true,
              ),
            ),
          ),
          const SizedBox(width: 12),
          IconButton(
            tooltip: 'Notifications',
            onPressed: () {},
            icon: const Icon(Icons.notifications_none),
          ),
        ],
      ),
    );
  }
}
