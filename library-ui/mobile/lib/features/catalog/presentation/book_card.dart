import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../domain/book.dart';
import 'book_cover.dart';

class BookCard extends StatelessWidget {
  const BookCard({
    super.key,
    required this.book,
    required this.author,
    this.onTap,
  });

  final Book book;
  final String author;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(6),
      child: SizedBox(
        width: 150,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(child: BookCover(book: book, width: 126, height: 178)),
            const SizedBox(height: 11),
            Text(
              book.title,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontWeight: FontWeight.w700,
                color: AppColors.navy,
                fontSize: 13,
                height: 1.2,
              ),
            ),
            const SizedBox(height: 3),
            Text(
              author,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 5),
            Row(
              children: [
                const Icon(Icons.star_rounded,
                    color: Color(0xFFF3A712), size: 15),
                const SizedBox(width: 3),
                Text(
                  '${4 + (book.id % 8) / 10}',
                  style: const TextStyle(
                    color: AppColors.navy,
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const Spacer(),
                Icon(
                  book.isPhysical ? Icons.menu_book_outlined : Icons.tablet_mac,
                  size: 14,
                  color: AppColors.muted,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
