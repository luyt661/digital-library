import 'package:flutter/material.dart';

import '../domain/book.dart';

class BookCover extends StatelessWidget {
  const BookCover({
    super.key,
    required this.book,
    this.width = 118,
    this.height = 168,
  });

  final Book book;
  final double width;
  final double height;

  static const _colors = [
    Color(0xFF0D3B66),
    Color(0xFF16697A),
    Color(0xFF7A3E65),
    Color(0xFF31572C),
    Color(0xFF8F2D56),
    Color(0xFF3D405B),
  ];

  @override
  Widget build(BuildContext context) {
    final color = _colors[book.id.abs() % _colors.length];
    final words = book.title.split(' ');
    final initials = words.take(2).map((word) => word[0]).join();
    if (width < 70) {
      return Container(
        width: width,
        height: height,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: color,
          borderRadius: BorderRadius.circular(4),
          border: Border.all(color: Colors.black12),
        ),
        child: Text(
          initials.toUpperCase(),
          style: TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.w900,
            fontSize: width * .25,
          ),
        ),
      );
    }
    return Container(
      width: width,
      height: height,
      padding: EdgeInsets.all(width * .1),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(5),
        border: Border.all(color: Colors.black12),
        boxShadow: const [
          BoxShadow(
            color: Color(0x22071E3D),
            blurRadius: 10,
            offset: Offset(0, 5),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(width: 25, height: 3, color: Colors.white70),
          const Spacer(),
          Text(
            initials.toUpperCase(),
            style: TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.w900,
              fontSize: width * .25,
            ),
          ),
          const SizedBox(height: 5),
          Text(
            book.title,
            maxLines: 3,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              color: Colors.white,
              height: 1.05,
              fontSize: width * .095,
              fontWeight: FontWeight.w700,
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(child: Container(height: 1, color: Colors.white38)),
              const SizedBox(width: 5),
              const Icon(Icons.local_library, color: Colors.white70, size: 12),
            ],
          ),
        ],
      ),
    );
  }
}
