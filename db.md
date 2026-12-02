// =========================================================================
// ========================= 1. ĐỊNH NGHĨA CÁC ENUM =========================
// =========================================================================

// --- Book Catalog Enums ---
Enum book_type {
PHYSICAL
DIGITAL
}

// Bộ trạng thái chung tối giản áp dụng cho hệ thống (books, categories, members...)
Enum status {
ACTIVE
INACTIVE
PENDING
COMPLETED
CANCELLED
REMOVED
MAINTENANCE
LOST
}

// --- Member Enums ---
Enum role {
MEMBER
LIBRARIAN
ADMIN
}

// --- Notification Enums ---
Enum notification_type {
LOAN_CREATED
DUE_SOON
DUE_TODAY
OVERDUE
FINE_CREATED
FINE_PAID
BOOK_RETURNS
}

// =========================================================================
// ========================= 2. ĐỊNH NGHĨA CÁC BẢNG =========================
// =========================================================================

// --------------------------------------------------
// [SERVICE 1] BOOK CATALOG SERVICE
// --------------------------------------------------
Table authors {
author_id int [pk, increment]
full_name varchar
biography text
created_at timestamp
updated_at timestamp
}

Table publishers {
publisher_id int [pk, increment]
name varchar [unique]
address varchar
created_at timestamp
updated_at timestamp
}

Table categories {
category_id int [pk, increment]
name varchar [unique]
description text
status status
}

Table books {
book_id int [pk, increment]
isbn varchar [unique]
title varchar
description text
publication_year int
language varchar
cover_image varchar
book_type book_type
author_id int
publisher_id int
category_id int
status status
created_at timestamp
updated_at timestamp
Note: 'Cần index: idx_books_created_at(created_at), idx_books_category_id(category_id)'
}

Table book_copies {
copy_id int [pk, increment]
book_id int
barcode varchar [unique]
shelf_code varchar
// Note: ACTIVE = bản sao sẵn sàng cho mượn (available)
//       PENDING = đang bị giữ chỗ cho 1 loan_item chưa được duyệt
//       INACTIVE = đang được cho mượn (on loan)
//       MAINTENANCE = đang bảo trì/sửa chữa
//       LOST = bị mất
//       REMOVED = đã thanh lý / gỡ khỏi hệ thống
status status // Chuyển từ copy_status -> status theo yêu cầu
condition_status varchar
version int
created_at timestamp
updated_at timestamp
Note: 'Cần index: idx_book_copies_status(status)'
}

// Đổi tên từ digital_book_details -> digital_book_detail theo yêu cầu
Table digital_book_detail {
book_id int [pk]
file_url varchar
file_format varchar
max_concurrent_loans int
access_duration_days int
download_allowed boolean
created_at timestamp
updated_at timestamp
}

// --------------------------------------------------
// [SERVICE 2] MEMBER SERVICE
// --------------------------------------------------
Table members {
member_id int [pk, increment]
membership_number varchar [unique]
email varchar [unique]
password varchar
role role
status status // Đồng bộ hóa sử dụng chung enum status tối giản
max_active_loans int
joined_at timestamp
created_at timestamp
updated_at timestamp
}

Table member_profiles {
member_id int [pk]
full_name varchar
date_of_birth date
phone varchar
avatar_url varchar
gender varchar
}

// ĐÃ XOÁ: bảng member_addresses theo yêu cầu

// --------------------------------------------------
// [SERVICE 3] LOAN SERVICE
// --------------------------------------------------
Table loans {
loan_id int [pk, increment]
member_id int [note: 'ID logic liên kết với Member Service']
// Đang giữ borrowed_at, nếu ý bạn là "xoá borrowed_at ở loans" thì có thể bỏ dòng dưới.
// Hiện tại đang xoá từ "borrow" ở chữ loans theo đúng mô tả text.
borrowed_at timestamp  
 status status // Chuyển từ loan_status -> status để tối giản hoá
total_items int
created_by varchar
approved_by varchar
approved_at timestamp
rejection_reason varchar
idempotency_key varchar [unique]
created_at timestamp
updated_at timestamp
Note: 'Cần index: idx_loans_status(status), idx_loans_created_at(created_at)'
}

Table loan_items {
loan_item_id int [pk, increment]
loan_id int
book_id int [note: 'ID logic liên kết với Book Catalog Service']
copy_id int [note: 'ID logic liên kết với Book Catalog Service (book_copies)']
book_type book_type
borrowed_at timestamp
due_at timestamp
returned_at timestamp
status status // Chuyển từ loan_item_status -> status
renewal_count int
version int
created_at timestamp
updated_at timestamp
Note: 'Cần index: idx_loan_items_status(status), idx_loan_items_due_at(due_at), idx_loan_items_borrowed_at(borrowed_at), idx_loan_items_returned_at(returned_at)'
}

// --------------------------------------------------
// [SERVICE 4] FINE SERVICE
// --------------------------------------------------
Table fines {
fine_id int [pk, increment]
loan_item_id int [unique, note: 'ID logic liên kết với Loan Service']
member_id int [note: 'ID logic liên kết với Member Service']
policy_id int
// ĐÃ XOÁ: due_date
// ĐÃ XOÁ: calculated_until
overdue_days int
daily_rate_snapshot decimal
fine_amount decimal
// ĐÃ XOÁ: paid_amount
status status // Chuyển từ fine_status -> status
created_at timestamp
updated_at timestamp
}

Table fine_payments {
payment_id int [pk, increment]
fine_id int
amount decimal
payment_method varchar
transaction_reference varchar
status status // Chuyển từ payment_status -> status
paid_at timestamp
created_at timestamp
}

Table fine_policies {
policy_id int [pk, increment]
policy_name varchar
daily_rate decimal
grace_days int
maximum_fine decimal
effective_from timestamp
effective_to timestamp
active boolean
created_at timestamp
updated_at timestamp
}

// --------------------------------------------------
// [SERVICE 5] NOTIFICATION SERVICE
// --------------------------------------------------
// ĐÃ XOÁ: các trường email_enable, overdue_reminder_enabled theo yêu cầu
Table notification_preferences {
preference_id int [pk, increment]
member_id int [unique, note: 'ID logic liên kết với Member Service']
in_app_enabled boolean
due_soon_days int
created_at timestamp
updated_at timestamp
}

Table notifications {
notification_id int [pk, increment]
member_id int [note: 'ID logic liên kết với Member Service']
loan_item_id int [note: 'ID logic liên kết với Loan Service']
notification_type notification_type
channel varchar
title varchar
content text
scheduled_at timestamp
// ĐÃ XOÁ: sent_at
status status // Chuyển từ notification_status -> status
deduplication_key varchar [unique]
created_at timestamp
updated_at timestamp
Note: 'Cần index: idx_notifications_member_status(member_id, status)'
}

// ĐÃ XOÁ hoàn toàn bảng: notification_attempts theo yêu cầu

// =========================================================================
// ========================= 3. PHÂN NHÓM SERVICES ==========================
// =========================================================================

TableGroup Book_Catalog_Service {
authors
publishers
categories
books
book_copies
digital_book_detail // Cập nhật tên bảng mới
}

TableGroup Member_Service {
members
member_profiles
// Đã bỏ member_addresses khỏi group
}

TableGroup Loan_Service {
loans
loan_items
}

TableGroup Fine_Service {
fines
fine_payments
fine_policies
}

TableGroup Notification_Service {
notification_preferences
notifications
// Đã bỏ notification_attempts khỏi group
}

// =========================================================================
// ========================= 4. ĐỊNH NGHĨA QUAN HỆ =========================
// =========================================================================

// --- A. QUAN HỆ VẬT LÝ (Trong cùng 1 Service) ---

// Book Catalog Service
Ref: authors.author_id < books.author_id [delete: cascade]
Ref: publishers.publisher_id < books.publisher_id [delete: cascade]
Ref: categories.category_id < books.category_id [delete: cascade]
Ref: books.book_id < book_copies.book_id [delete: cascade]
Ref: books.book_id - digital_book_detail.book_id [delete: cascade] // Cập nhật tên bảng mới

// Member Service
Ref: members.member_id - member_profiles.member_id [delete: cascade]
// Đã xoá Ref tới member_addresses

// Loan Service
Ref: loans.loan_id < loan_items.loan_id [delete: cascade]

// Fine Service
Ref: fine_policies.policy_id < fines.policy_id
Ref: fines.fine_id < fine_payments.fine_id [delete: cascade]

// Notification Service
// Đã xoá Ref tới notification_attempts

// --- B. QUAN HỆ LOGIC LIÊN DỊCH VỤ (Cross-Service) ---

// Nối từ Member_Service sang các Service khác
Ref: members.member_id < loans.member_id [color: #999]
Ref: members.member_id < fines.member_id [color: #999]
Ref: members.member_id - notification_preferences.member_id [color: #999]
Ref: members.member_id < notifications.member_id [color: #999]

// Nối từ Book_Catalog_Service sang các Service khác
Ref: books.book_id < loan_items.book_id [color: #999]
Ref: book_copies.copy_id < loan_items.copy_id [color: #999]

// Nối từ Loan_Service sang các Service khác
Ref: loan_items.loan_item_id - fines.loan_item_id [color: #999]
Ref: loan_items.loan_item_id < notifications.loan_item_id [color: #999]
