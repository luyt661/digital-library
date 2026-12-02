import 'package:flutter/material.dart';

import '../theme/app_theme.dart';

class BrandMark extends StatelessWidget {
  const BrandMark({
    super.key,
    this.compact = false,
    this.light = false,
    this.admin = false,
  });

  final bool compact;
  final bool light;
  final bool admin;

  @override
  Widget build(BuildContext context) {
    final color = light ? Colors.white : AppColors.primary;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: compact ? 30 : 38,
          height: compact ? 30 : 38,
          decoration: BoxDecoration(
            color: light ? Colors.white.withOpacity(.12) : AppColors.secondary,
            borderRadius: BorderRadius.circular(6),
          ),
          child: Icon(Icons.local_library_outlined,
              size: compact ? 19 : 23,
              color: light ? Colors.white : AppColors.primary),
        ),
        const SizedBox(width: 10),
        SizedBox(
          width: compact ? 145 : 210,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                admin
                    ? 'Digital Sanctuary'
                    : compact
                        ? 'Library System'
                        : 'Library Management',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(
                  color: color,
                  fontSize: compact ? 15 : 17,
                  fontWeight: FontWeight.w800,
                ),
              ),
              if (!compact)
                Text(
                  'DIGITAL LIBRARY',
                  style: TextStyle(
                    color: light ? Colors.white70 : AppColors.muted,
                    fontSize: 9,
                    fontWeight: FontWeight.w700,
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}
