from datetime import datetime, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS
from functools import wraps

app = Flask(__name__)
CORS(app)


@app.route("/")
def index():
    return "Backend is running. Try /api/books or /api/members."


# ====================================================================
# In-memory data storage (use a real DB in production)
# ====================================================================

users = {
    "admin": {"password": "admin123", "role": "admin", "name": "Admin User"},
    "user": {"password": "user123", "role": "user", "name": "Regular User"},
}

books = [
    {
        "id": 1,
        "type": "book",
        "name": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "category": "Fiction",
        "serialNo": "B001",
        "available": True,
    },
    {
        "id": 2,
        "type": "book",
        "name": "1984",
        "author": "George Orwell",
        "category": "Fiction",
        "serialNo": "B002",
        "available": True,
    },
    {
        "id": 3,
        "type": "movie",
        "name": "Inception",
        "author": "Christopher Nolan",
        "category": "Sci-Fi",
        "serialNo": "M001",
        "available": True,
    },
    {
        "id": 4,
        "type": "book",
        "name": "To Kill a Mockingbird",
        "author": "Harper Lee",
        "category": "Fiction",
        "serialNo": "B003",
        "available": True,
    },
]

members = [
    {
        "id": 1,
        "name": "John Doe",
        "memberNo": "MEM001",
        "membershipType": "6 months",
        "startDate": "2024-06-01",
        "endDate": "2024-12-01",
        "status": "active",
    },
    {
        "id": 2,
        "name": "Jane Smith",
        "memberNo": "MEM002",
        "membershipType": "1 year",
        "startDate": "2024-01-01",
        "endDate": "2025-01-01",
        "status": "active",
    },
]

issued_books = []  # active and returned issue records

book_counter = 5  # next book id
member_counter = 3  # next member id


# ====================================================================
# Helper functions
# ====================================================================

def parse_date(value: str) -> datetime:
    """Parse date string in YYYY-MM-DD format."""
    try:
        return datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        raise ValueError(f"Invalid date format: {value}. Expected YYYY-MM-DD")


def today_date() -> datetime:
    """Return today's date with time cleared."""
    return datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)


def calculate_membership_end(start_date_str: str, membership_type: str) -> str:
    """Return new endDate string based on membershipType."""
    start = parse_date(start_date_str)
    if membership_type == "6 months":
        end = start + timedelta(days=180)
    elif membership_type == "1 year":
        end = start + timedelta(days=365)
    else:  # "2 years"
        end = start + timedelta(days=730)
    return end.strftime("%Y-%m-%d")


def error_response(message: str, status_code: int = 400):
    """Return a standard error JSON."""
    return jsonify({"success": False, "message": message}), status_code


def require_role(allowed_roles):
    """Decorator to check user role."""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # In a real app, get role from JWT/session
            # For this demo, we'll get it from header
            role = request.headers.get('X-User-Role')
            if role not in allowed_roles:
                return error_response("Access denied", 403)
            return f(*args, **kwargs)
        return decorated_function
    return decorator


# ====================================================================
# Authentication
# ====================================================================

@app.route("/api/login", methods=["POST"])
def login():
    data = request.json or {}
    username = data.get("username")
    password = data.get("password")
    role = data.get("role")

    if not username or not password or not role:
        return error_response("Username, password and role are required.")

    user = users.get(username)
    if user and user["password"] == password and user["role"] == role:
        return jsonify(
            {
                "success": True,
                "user": {
                    "username": username,
                    "role": role,
                    "name": user["name"],
                },
            }
        )

    return error_response("Invalid credentials", 401)


# ====================================================================
# Books Management
# ====================================================================

@app.route("/api/books", methods=["GET"])
def get_books():
    return jsonify({"success": True, "books": books})


@app.route("/api/books/available", methods=["GET"])
def get_available_books():
    available = [b for b in books if b.get("available")]
    return jsonify({"success": True, "books": available})


@app.route("/api/books/search", methods=["POST"])
def search_books():
    """
    Search by name and/or category.
    At least one of them is required.
    """
    data = request.json or {}
    name = (data.get("name") or "").strip().lower()
    category = (data.get("category") or "").strip()

    if not name and not category:
        return error_response("Please provide at least one search criteria")

    results = books
    if name:
        results = [b for b in results if name in b["name"].lower()]
    if category:
        results = [b for b in results if b["category"] == category]

    # Add radio button selection field to results
    for book in results:
        book["selectable"] = book.get("available", False)

    return jsonify({"success": True, "books": results})


@app.route("/api/books", methods=["POST"])
@require_role(['admin'])
def add_book():
    """Add Book - All fields mandatory, default type is 'book'."""
    global book_counter
    data = request.json or {}

    # Default to 'book' if not specified
    book_type = data.get("type", "book")
    
    required_fields = ["name", "author", "category", "serialNo"]
    for field in required_fields:
        if not data.get(field):
            return error_response(f"{field} is required")

    new_book = {
        "id": book_counter,
        "type": book_type,
        "name": data["name"],
        "author": data["author"],
        "category": data["category"],
        "serialNo": data["serialNo"],
        "available": True,
    }
    books.append(new_book)
    book_counter += 1

    return jsonify(
        {"success": True, "message": "Book added successfully", "book": new_book}
    )


@app.route("/api/books/<int:book_id>", methods=["PUT"])
@require_role(['admin'])
def update_book(book_id):
    """Update Book - All fields mandatory, default type is 'book'."""
    data = request.json or {}
    book = next((b for b in books if b["id"] == book_id), None)

    if not book:
        return error_response("Book not found", 404)

    # Default to 'book' if not specified
    book_type = data.get("type", "book")
    
    required_fields = ["name", "author", "category", "serialNo"]
    for field in required_fields:
        if not data.get(field):
            return error_response(f"{field} is required")

    book["type"] = book_type
    book["name"] = data["name"]
    book["author"] = data["author"]
    book["category"] = data["category"]
    book["serialNo"] = data["serialNo"]

    return jsonify(
        {"success": True, "message": "Book updated successfully", "book": book}
    )


# ====================================================================
# Membership Management
# ====================================================================

@app.route("/api/members", methods=["GET"])
def get_members():
    return jsonify({"success": True, "members": members})


@app.route("/api/members", methods=["POST"])
@require_role(['admin'])
def add_member():
    """
    Add Membership - All fields mandatory.
    Default membershipType is '6 months' if not specified.
    """
    global member_counter
    data = request.json or {}

    required_fields = ["name", "memberNo", "startDate"]
    for field in required_fields:
        if not data.get(field):
            return error_response(f"{field} is required")

    # Default to '6 months' if not specified
    membership_type = data.get("membershipType", "6 months")
    if membership_type not in ["6 months", "1 year", "2 years"]:
        return error_response("membershipType must be '6 months', '1 year', or '2 years'")

    # Calculate end date based on membershipType
    start_date = data["startDate"]
    try:
        end_date = calculate_membership_end(start_date, membership_type)
    except ValueError as e:
        return error_response(str(e))

    new_member = {
        "id": member_counter,
        "name": data["name"],
        "memberNo": data["memberNo"],
        "membershipType": membership_type,
        "startDate": start_date,
        "endDate": end_date,
        "status": "active",
    }
    members.append(new_member)
    member_counter += 1

    return jsonify(
        {"success": True, "message": "Member added successfully", "member": new_member}
    )


@app.route("/api/members/<int:member_id>", methods=["PUT"])
@require_role(['admin'])
def update_member(member_id):
    """
    Update Membership - Membership Number is mandatory.
    User can extend or cancel membership.
    Default extension is '6 months'.
    """
    data = request.json or {}
    member = next((m for m in members if m["id"] == member_id), None)

    if not member:
        return error_response("Member not found", 404)

    action = data.get("action")
    if action not in ("cancel", "extend"):
        return error_response("Invalid action. Must be 'cancel' or 'extend'")

    if action == "cancel":
        member["status"] = "cancelled"
        message = "Membership cancelled successfully"
    else:
        # Extend membership
        try:
            current_end = parse_date(member["endDate"])
        except ValueError:
            return error_response("Invalid stored endDate format")

        duration = data.get("extensionDuration", "6 months")
        if duration == "6 months":
            new_end = current_end + timedelta(days=180)
        elif duration == "1 year":
            new_end = current_end + timedelta(days=365)
        elif duration == "2 years":
            new_end = current_end + timedelta(days=730)
        else:
            return error_response("Invalid extension duration")

        member["endDate"] = new_end.strftime("%Y-%m-%d")
        member["membershipType"] = duration
        message = f"Membership extended by {duration} successfully"

    return jsonify(
        {"success": True, "message": message, "member": member}
    )


@app.route("/api/members/search", methods=["POST"])
def search_member():
    """Search member by membership number or name."""
    data = request.json or {}
    member_no = (data.get("memberNo") or "").strip()
    name = (data.get("name") or "").strip().lower()

    if not member_no and not name:
        return error_response("Please provide membership number or name to search")

    results = members
    if member_no:
        results = [m for m in results if m["memberNo"] == member_no]
    if name:
        results = [m for m in results if name in m["name"].lower()]

    return jsonify({"success": True, "members": results})


# ====================================================================
# User Management
# ====================================================================

@app.route("/api/users", methods=["POST"])
@require_role(['admin'])
def add_user():
    """
    User Management - New user or existing.
    Default option is 'new'.
    Name is mandatory.
    """
    data = request.json or {}

    user_type = data.get("userType", "new")  # 'new' or 'existing'
    
    if not data.get("name"):
        return error_response("Name is required")

    if user_type == "new":
        username = data.get("username")
        if not username:
            return error_response("Username is required for new user")

        if username in users:
            return error_response("Username already exists")

        users[username] = {
            "password": data.get("password", "default123"),
            "role": data.get("role", "user"),
            "name": data["name"],
        }
        message = "New user added successfully"
    else:
        # Update existing user
        username = data.get("username")
        if not username:
            return error_response("Username is required for existing user")

        if username not in users:
            return error_response("User not found")

        # Update user details
        if "password" in data:
            users[username]["password"] = data["password"]
        if "role" in data:
            users[username]["role"] = data["role"]
        users[username]["name"] = data["name"]
        message = "User updated successfully"

    return jsonify({"success": True, "message": message})


# ====================================================================
# Book Issue / Return
# ====================================================================

@app.route("/api/issue", methods=["POST"])
@require_role(['admin', 'user'])
def issue_book():
    """
    Book Issue:
    - Name of book required
    - Author automatically populated (non-editable)
    - Issue Date cannot be earlier than today
    - Return Date defaults to 15 days ahead, can be edited to earlier date
    - Remarks is non-mandatory
    """
    data = request.json or {}

    # Validate required fields
    if not data.get("bookId"):
        return error_response("Book selection is required")
    
    if not data.get("memberName"):
        return error_response("Member name is required")

    # Get today's date for validation
    today = today_date()
    
    # Use provided issue date or today's date
    if data.get("issueDate"):
        try:
            issue_date = parse_date(data["issueDate"])
        except ValueError as e:
            return error_response(str(e))
    else:
        issue_date = today
        data["issueDate"] = issue_date.strftime("%Y-%m-%d")

    # Validate issue date
    if issue_date < today:
        return error_response("Issue date cannot be earlier than today")

    # Calculate return date (default 15 days ahead)
    if data.get("returnDate"):
        try:
            return_date = parse_date(data["returnDate"])
        except ValueError as e:
            return error_response(str(e))
    else:
        return_date = issue_date + timedelta(days=15)
        data["returnDate"] = return_date.strftime("%Y-%m-%d")

    # Validate return date constraints
    max_return = issue_date + timedelta(days=15)
    if return_date > max_return:
        return error_response("Return date cannot be more than 15 days from issue date")

    # Find the book
    book = next((b for b in books if b["id"] == data["bookId"]), None)
    if not book:
        return error_response("Book not found")

    if not book.get("available", False):
        return error_response("Book is not available for issue")

    # Mark book as issued
    book["available"] = False

    # Create issue record
    issued_record = {
        "id": len(issued_books) + 1,
        "bookId": data["bookId"],
        "bookName": book["name"],
        "author": book["author"],  # Automatically populated
        "serialNo": book["serialNo"],
        "memberName": data["memberName"],
        "issueDate": data["issueDate"],
        "returnDate": data["returnDate"],
        "remarks": data.get("remarks", ""),
        "returned": False,
        "fine": 0,
        "finePaid": False,
        "actualReturnDate": None,
    }
    issued_books.append(issued_record)

    return jsonify(
        {
            "success": True, 
            "message": "Book issued successfully", 
            "issue": issued_record
        }
    )


@app.route("/api/issued-books", methods=["GET"])
@require_role(['admin', 'user'])
def get_issued_books():
    active = [ib for ib in issued_books if not ib.get("returned")]
    return jsonify({"success": True, "books": active})


@app.route("/api/return", methods=["POST"])
@require_role(['admin', 'user'])
def return_book():
    """
    Return Book:
    - Name of Book required
    - Author name automatically populated (non-editable)
    - Serial No of the book is mandatory
    - Issue Date automatically populated (non-editable)
    - Return Date automatically populated to the date selected while issuing
    - Can be edited to date earlier or later
    - Shows Fine Pay page regardless of fine amount
    """
    data = request.json or {}

    # Validate required fields
    if not data.get("bookName"):
        return error_response("Book name is required")
    
    if not data.get("serialNo"):
        return error_response("Serial number is required")

    # Find the issued book
    issued_book = next(
        (ib for ib in issued_books 
         if ib["bookName"].lower() == data["bookName"].lower() 
         and ib["serialNo"] == data["serialNo"] 
         and not ib.get("returned")),
        None
    )
    
    if not issued_book:
        return error_response("No active issue found for this book and serial number")

    # Use provided return date or the scheduled return date
    actual_return_str = data.get("actualReturnDate", issued_book["returnDate"])
    
    try:
        expected_return = parse_date(issued_book["returnDate"])
        actual_return = parse_date(actual_return_str)
        issue_date = parse_date(issued_book["issueDate"])
    except ValueError as e:
        return error_response(str(e))

    # Calculate fine (₹10 per day late, assumption)
    days_late = max(0, (actual_return - expected_return).days)
    fine = days_late * 10

    # Update the issue record with return info (but don't mark as returned yet)
    issued_book["actualReturnDate"] = actual_return_str
    issued_book["calculatedFine"] = fine
    issued_book["daysLate"] = days_late

    # Return fine information (frontend will show Pay Fine page)
    return jsonify({
        "success": True,
        "message": "Fine calculation complete",
        "issueId": issued_book["id"],
        "bookName": issued_book["bookName"],
        "author": issued_book["author"],
        "serialNo": issued_book["serialNo"],
        "issueDate": issued_book["issueDate"],
        "scheduledReturnDate": issued_book["returnDate"],
        "actualReturnDate": actual_return_str,
        "daysLate": days_late,
        "fine": fine,
        "requiresFinePayment": fine > 0,
    })


@app.route("/api/return/confirm", methods=["POST"])
@require_role(['admin', 'user'])
def confirm_return():
    """
    Fine Pay/Confirm Return:
    - All fields are populated except Fine Paid and Remarks
    - If no fine, user can press confirm directly
    - For pending fine, Fine Paid checkbox must be selected
    - Book is returned after successful confirmation
    """
    data = request.json or {}

    issue_id = data.get("issueId")
    if not issue_id:
        return error_response("Issue ID is required")

    issued_book = next((ib for ib in issued_books if ib["id"] == issue_id), None)
    if not issued_book:
        return error_response("Issue record not found", 404)

    fine = issued_book.get("calculatedFine", 0)
    fine_paid = data.get("finePaid", False)

    # Validate fine payment for pending fines
    if fine > 0 and not fine_paid:
        return error_response("Please select 'Fine Paid' checkbox to complete the transaction")

    # Complete the return process
    issued_book["returned"] = True
    issued_book["fine"] = fine
    issued_book["finePaid"] = fine_paid
    issued_book["returnRemarks"] = data.get("remarks", "")
    issued_book["returnConfirmedDate"] = datetime.now().strftime("%Y-%m-%d")

    # Make the book available again
    book = next((b for b in books if b["id"] == issued_book["bookId"]), None)
    if book:
        book["available"] = True

    return jsonify({
        "success": True,
        "message": "Book return completed successfully",
        "fine": fine,
        "finePaid": fine_paid,
    })


# ====================================================================
# Reports Module (Accessible by both admin and user)
# ====================================================================

@app.route("/api/reports/books/available", methods=["GET"])
@require_role(['admin', 'user'])
def report_available_books():
    """Report: All available books"""
    available = [b for b in books if b.get("available")]
    return jsonify({
        "success": True,
        "count": len(available),
        "books": available
    })


@app.route("/api/reports/books/issued", methods=["GET"])
@require_role(['admin', 'user'])
def report_issued_books():
    """Report: Currently issued books"""
    active = [ib for ib in issued_books if not ib.get("returned")]
    return jsonify({
        "success": True,
        "count": len(active),
        "books": active
    })


@app.route("/api/reports/books/overdue", methods=["GET"])
@require_role(['admin', 'user'])
def report_overdue_books():
    """Report: Overdue books with fine calculation"""
    today = today_date()
    overdue = []
    
    for issue in issued_books:
        if not issue.get("returned"):
            try:
                return_date = parse_date(issue["returnDate"])
                if return_date < today:
                    days_late = (today - return_date).days
                    fine = days_late * 10
                    issue_copy = issue.copy()
                    issue_copy["daysOverdue"] = days_late
                    issue_copy["fine"] = fine
                    overdue.append(issue_copy)
            except ValueError:
                continue
    
    return jsonify({
        "success": True,
        "count": len(overdue),
        "totalFine": sum(item["fine"] for item in overdue),
        "books": overdue
    })


@app.route("/api/reports/members/active", methods=["GET"])
@require_role(['admin', 'user'])
def report_active_members():
    """Report: Active members"""
    active_members = [m for m in members if m.get("status") == "active"]
    return jsonify({
        "success": True,
        "count": len(active_members),
        "members": active_members
    })


@app.route("/api/reports/transactions", methods=["GET"])
@require_role(['admin', 'user'])
def report_transactions():
    """Report: All transactions (issues and returns)"""
    # Combine all issued books (both active and returned)
    all_transactions = issued_books.copy()
    
    # Sort by issue date (newest first)
    all_transactions.sort(key=lambda x: x.get("issueDate", ""), reverse=True)
    
    return jsonify({
        "success": True,
        "count": len(all_transactions),
        "transactions": all_transactions
    })


@app.route("/api/reports/fines/collected", methods=["GET"])
@require_role(['admin'])
def report_collected_fines():
    """Report: Collected fines (admin only)"""
    returned_with_fines = [
        ib for ib in issued_books 
        if ib.get("returned") and ib.get("fine", 0) > 0 and ib.get("finePaid", False)
    ]
    
    total_collected = sum(ib.get("fine", 0) for ib in returned_with_fines)
    
    return jsonify({
        "success": True,
        "count": len(returned_with_fines),
        "totalCollected": total_collected,
        "transactions": returned_with_fines
    })


@app.route("/api/reports/fines/pending", methods=["GET"])
@require_role(['admin'])
def report_pending_fines():
    """Report: Pending fines (admin only)"""
    returned_with_unpaid_fines = [
        ib for ib in issued_books 
        if ib.get("returned") and ib.get("fine", 0) > 0 and not ib.get("finePaid", False)
    ]
    
    total_pending = sum(ib.get("fine", 0) for ib in returned_with_unpaid_fines)
    
    return jsonify({
        "success": True,
        "count": len(returned_with_unpaid_fines),
        "totalPending": total_pending,
        "transactions": returned_with_unpaid_fines
    })


# ====================================================================
# Maintenance Module (Admin only)
# ====================================================================

@app.route("/api/maintenance/backup", methods=["POST"])
@require_role(['admin'])
def backup_data():
    """Maintenance: Backup all data (simulated)"""
    backup = {
        "books": books,
        "members": members,
        "issued_books": issued_books,
        "users": users,
        "timestamp": datetime.now().isoformat()
    }
    
    # In a real app, save to file or database
    return jsonify({
        "success": True,
        "message": "Backup created successfully",
        "timestamp": backup["timestamp"],
        "counts": {
            "books": len(books),
            "members": len(members),
            "issued_books": len(issued_books),
            "users": len(users)
        }
    })


@app.route("/api/maintenance/stats", methods=["GET"])
@require_role(['admin'])
def system_stats():
    """Maintenance: System statistics"""
    available_books = len([b for b in books if b.get("available")])
    issued_active = len([ib for ib in issued_books if not ib.get("returned")])
    active_members = len([m for m in members if m.get("status") == "active"])
    
    total_fine_collected = sum(
        ib.get("fine", 0) for ib in issued_books 
        if ib.get("returned") and ib.get("finePaid", False)
    )
    
    return jsonify({
        "success": True,
        "stats": {
            "total_books": len(books),
            "available_books": available_books,
            "issued_books": issued_active,
            "total_members": len(members),
            "active_members": active_members,
            "total_transactions": len(issued_books),
            "total_fine_collected": total_fine_collected,
            "system_users": len(users)
        }
    })


# ====================================================================
# Utility endpoints for frontend
# ====================================================================

@app.route("/api/config", methods=["GET"])
def get_config():
    """Get system configuration and defaults"""
    return jsonify({
        "success": True,
        "config": {
            "defaultBookType": "book",
            "defaultMembershipType": "6 months",
            "defaultUserType": "new",
            "maxIssueDays": 15,
            "finePerDay": 10,
            "dateFormat": "YYYY-MM-DD",
            "availableCategories": list(set(b["category"] for b in books)),
            "availableMembershipTypes": ["6 months", "1 year", "2 years"]
        }
    })


@app.route("/api/validate/date", methods=["POST"])
def validate_date():
    """Validate date format and constraints"""
    data = request.json or {}
    date_str = data.get("date")
    constraint = data.get("constraint")  # 'past', 'future', 'today_or_future'
    
    if not date_str:
        return error_response("Date is required")
    
    try:
        date_obj = parse_date(date_str)
    except ValueError as e:
        return error_response(str(e))
    
    today = today_date()
    
    if constraint == "past":
        if date_obj >= today:
            return error_response("Date must be in the past")
    elif constraint == "future":
        if date_obj <= today:
            return error_response("Date must be in the future")
    elif constraint == "today_or_future":
        if date_obj < today:
            return error_response("Date cannot be in the past")
    
    return jsonify({
        "success": True,
        "message": "Date is valid",
        "date": date_str
    })


# ====================================================================
# Main entry
# ====================================================================

if __name__ == "__main__":
    # Run backend
    app.run(debug=True, port=5000)