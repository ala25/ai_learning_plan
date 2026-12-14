"""Day 14 • An inherited SQL report with a failing acceptance check.

Storage contract: receipts(id TEXT PRIMARY KEY, merchant TEXT, total INTEGER,
status TEXT) and reviews(receipt_id TEXT, reason TEXT). Each receipt can have
zero or many review records. Keep the same interface when fixing the report.
"""


def review_counts(connection):
    """Return a list of (receipt_id, review_count) tuples ordered by receipt ID."""
    return connection.execute(
        """
        SELECT r.id, COUNT(*)
        FROM receipts AS r JOIN reviews AS v ON r.id = v.receipt_id
        GROUP BY r.id
        ORDER BY r.id
        """
    ).fetchall()
