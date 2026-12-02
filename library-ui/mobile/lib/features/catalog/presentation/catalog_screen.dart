import 'package:flutter/material.dart';

import '../../../core/widgets/app_state_view.dart';
import '../../library/domain/library_models.dart';
import '../domain/book.dart';
import 'book_card.dart';
import 'book_cover.dart';
import 'catalog_controller.dart';

class CatalogScreen extends StatefulWidget {
  const CatalogScreen({
    super.key,
    required this.books,
    required this.categories,
    required this.authorNames,
  });

  final List<Book> books;
  final List<Category> categories;
  final Map<int, String> authorNames;

  @override
  State<CatalogScreen> createState() => _CatalogScreenState();
}

class _CatalogScreenState extends State<CatalogScreen> {
  final CatalogController _controller = CatalogController();

  @override
  void initState() {
    super.initState();
    _controller.books = widget.books;
  }

  @override
  void didUpdateWidget(covariant CatalogScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    _controller.books = widget.books;
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _showDetails(Book book) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Wrap(
            runSpacing: 18,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  BookCover(book: book, width: 94, height: 132),
                  const SizedBox(width: 20),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(book.title,
                            style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 6),
                        Text(widget.authorNames[book.authorId] ??
                            'Author #${book.authorId}'),
                        const SizedBox(height: 12),
                        Text('ISBN ${book.isbn}',
                            style: Theme.of(context).textTheme.bodySmall),
                        Text(
                            '${book.language} • ${book.publicationYear ?? '—'}',
                            style: Theme.of(context).textTheme.bodySmall),
                      ],
                    ),
                  ),
                ],
              ),
              Text(
                book.description.isEmpty
                    ? 'This catalog record does not include a description yet.'
                    : book.description,
              ),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.bookmark_add_outlined),
                  label: const Text('Add to reading list'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: _controller,
      builder: (context, _) {
        final books = _controller.filteredBooks;
        return ListView(
          padding: const EdgeInsets.fromLTRB(20, 24, 20, 110),
          children: [
            const SectionHeading(
              title: 'Explore the catalog',
              subtitle: 'Search the live collection from the library database.',
            ),
            const SizedBox(height: 20),
            TextField(
              onChanged: _controller.updateQuery,
              decoration: const InputDecoration(
                hintText: 'Search by title or ISBN',
                prefixIcon: Icon(Icons.search),
              ),
            ),
            const SizedBox(height: 14),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  ChoiceChip(
                    label: const Text('All books'),
                    selected: _controller.categoryId == null,
                    onSelected: (_) => _controller.updateCategory(null),
                  ),
                  const SizedBox(width: 8),
                  for (final category in widget.categories) ...[
                    ChoiceChip(
                      label: Text(category.name),
                      selected: _controller.categoryId == category.id,
                      onSelected: (_) =>
                          _controller.updateCategory(category.id),
                    ),
                    const SizedBox(width: 8),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 24),
            if (books.isEmpty)
              const AppStateView(
                icon: Icons.search_off,
                title: 'No matching books',
                message: 'Try a broader title, ISBN, or category.',
              )
            else
              LayoutBuilder(
                builder: (context, constraints) {
                  final columns = constraints.maxWidth >= 1100
                      ? 6
                      : constraints.maxWidth >= 760
                          ? 4
                          : constraints.maxWidth >= 480
                              ? 3
                              : 2;
                  return GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: books.length,
                    gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: columns,
                      mainAxisExtent: 272,
                      crossAxisSpacing: 16,
                      mainAxisSpacing: 24,
                    ),
                    itemBuilder: (context, index) => BookCard(
                      book: books[index],
                      author: widget.authorNames[books[index].authorId] ??
                          'Author #${books[index].authorId}',
                      onTap: () => _showDetails(books[index]),
                    ),
                  );
                },
              ),
          ],
        );
      },
    );
  }
}
