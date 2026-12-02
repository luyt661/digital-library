import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../core/config/app_config.dart';
import '../../../core/session/session_controller.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/app_state_view.dart';
import '../../../core/widgets/brand_mark.dart';
import '../../catalog/presentation/catalog_screen.dart';
import '../../library/data/library_repository.dart';
import '../../library/presentation/library_controller.dart';
import '../data/member_profile_repository.dart';
import 'member_home_screen.dart';
import 'member_profile_controller.dart';
import 'member_profile_screen.dart';
import 'member_secondary_screens.dart';

class MemberShell extends StatefulWidget {
  const MemberShell({super.key});

  @override
  State<MemberShell> createState() => _MemberShellState();
}

class _MemberShellState extends State<MemberShell> {
  late final LibraryController _controller;
  late final MemberProfileController _profileController;
  int _index = 0;

  static const _destinations = [
    NavigationDestination(icon: Icon(Icons.home_outlined), label: 'Home'),
    NavigationDestination(icon: Icon(Icons.menu_book_outlined), label: 'Book'),
    NavigationDestination(
        icon: Icon(Icons.auto_stories_outlined), label: 'My Library'),
    NavigationDestination(
        icon: Icon(Icons.event_available_outlined), label: 'Reservation'),
    NavigationDestination(
        icon: Icon(Icons.shopping_bag_outlined), label: 'Book Bag'),
  ];

  @override
  void initState() {
    super.initState();
    final session = context.read<SessionController>();
    _controller = LibraryController(
      repository: context.read<LibraryRepository>(),
      memberId: session.user!.memberId,
      token: session.token!,
      adminMode: false,
    )..load();
    _profileController = MemberProfileController(
      repository: context.read<MemberProfileRepository>(),
      session: session,
    )..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    _profileController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    return MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: _controller),
        ChangeNotifierProvider.value(value: _profileController),
      ],
      child: Consumer<LibraryController>(
        builder: (context, data, _) => LayoutBuilder(
          builder: (context, constraints) {
            final desktop = constraints.maxWidth >= 860;
            final body = data.loading
                ? const Center(child: CircularProgressIndicator())
                : data.error != null
                    ? AppStateView(
                        icon: Icons.cloud_off_outlined,
                        title: 'Could not load the library',
                        message: data.error!,
                        actionLabel: 'Try again',
                        onAction: data.load,
                      )
                    : IndexedStack(
                        index: _index,
                        children: [
                          MemberHomeScreen(
                            controller: data,
                            memberName: session.user!.fullName,
                            onExplore: () => setState(() => _index = 1),
                            onMyLibrary: () => setState(() => _index = 2),
                          ),
                          CatalogScreen(
                            books: data.books,
                            categories: data.categories,
                            authorNames: data.authorNames,
                          ),
                          MyLibraryScreen(controller: data),
                          const AppStateView(
                            icon: Icons.event_available_outlined,
                            title: 'No reservations yet',
                            message:
                                'Reservations will appear when the backend service is available.',
                          ),
                          const AppStateView(
                            icon: Icons.shopping_bag_outlined,
                            title: 'Your book bag is empty',
                            message:
                                'Book bag support is not exposed by the backend yet.',
                          ),
                          NotificationsScreen(controller: data),
                          MemberProfileScreen(
                            controller: _profileController,
                            onLogout: session.logout,
                          ),
                        ],
                      );
            return Scaffold(
              backgroundColor: AppColors.canvas,
              appBar: desktop
                  ? PreferredSize(
                      preferredSize: const Size.fromHeight(68),
                      child: _DesktopHeader(
                        selectedIndex: _index,
                        userName: session.user!.fullName,
                        avatarUrl: session.user!.avatarUrl,
                        onSelected: (value) => setState(() => _index = value),
                      ),
                    )
                  : AppBar(
                      title: const BrandMark(compact: true),
                      backgroundColor: Colors.white,
                      surfaceTintColor: Colors.white,
                      actions: [
                        IconButton(
                          tooltip: 'Notifications',
                          onPressed: () => setState(() => _index = 5),
                          icon: const Icon(Icons.notifications_none),
                        ),
                        IconButton(
                          tooltip: 'Profile',
                          onPressed: () => setState(() => _index = 6),
                          icon: _HeaderAvatar(
                            userName: session.user!.fullName,
                            avatarUrl: session.user!.avatarUrl,
                            radius: 14,
                          ),
                        ),
                      ],
                    ),
              body: Center(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 1320),
                  child: body,
                ),
              ),
              bottomNavigationBar: desktop
                  ? null
                  : NavigationBar(
                      selectedIndex: _index < _destinations.length ? _index : 0,
                      onDestinationSelected: (value) =>
                          setState(() => _index = value),
                      destinations: _destinations,
                    ),
            );
          },
        ),
      ),
    );
  }
}

class _DesktopHeader extends StatelessWidget {
  const _DesktopHeader({
    required this.selectedIndex,
    required this.userName,
    required this.avatarUrl,
    required this.onSelected,
  });

  final int selectedIndex;
  final String userName;
  final String? avatarUrl;
  final ValueChanged<int> onSelected;

  @override
  Widget build(BuildContext context) {
    const labels = [
      'Home',
      'Book',
      'My Library',
      'Reservation',
      'Book Bag',
    ];
    return Material(
      color: Colors.white,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 28),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: AppColors.border)),
        ),
        child: Row(
          children: [
            const BrandMark(compact: true),
            const SizedBox(width: 28),
            for (var index = 0; index < labels.length; index++)
              TextButton(
                onPressed: () => onSelected(index),
                child: Text(
                  labels[index],
                  style: TextStyle(
                    color: selectedIndex == index
                        ? AppColors.blue
                        : AppColors.muted,
                    fontWeight: selectedIndex == index
                        ? FontWeight.w700
                        : FontWeight.w500,
                  ),
                ),
              ),
            const Spacer(),
            IconButton(
              tooltip: 'Notifications',
              onPressed: () => onSelected(5),
              icon: const Icon(Icons.notifications_none),
            ),
            const SizedBox(width: 8),
            InkWell(
              onTap: () => onSelected(6),
              borderRadius: BorderRadius.circular(6),
              child: Padding(
                padding: const EdgeInsets.all(8),
                child: Row(
                  children: [
                    _HeaderAvatar(
                      userName: userName,
                      avatarUrl: avatarUrl,
                      radius: 16,
                    ),
                    const SizedBox(width: 8),
                    Text(userName,
                        style: Theme.of(context).textTheme.titleMedium),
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

class _HeaderAvatar extends StatelessWidget {
  const _HeaderAvatar({
    required this.userName,
    required this.avatarUrl,
    required this.radius,
  });

  final String userName;
  final String? avatarUrl;
  final double radius;

  @override
  Widget build(BuildContext context) {
    final resolvedUrl = AppConfig.resolveApiUrl(avatarUrl);
    return CircleAvatar(
      radius: radius,
      backgroundColor: AppColors.navy,
      foregroundImage: resolvedUrl.isEmpty ? null : NetworkImage(resolvedUrl),
      child: Text(
        userName.isEmpty ? '?' : userName[0].toUpperCase(),
        style: TextStyle(color: Colors.white, fontSize: radius * 0.75),
      ),
    );
  }
}
