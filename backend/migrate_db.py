
import sqlite3

DB_NAME = "career_compass.db"

connection = sqlite3.connect(DB_NAME)
cursor = connection.cursor()

cursor.execute("PRAGMA table_info(users)")
existing_columns = [
    column[1] for column in cursor.fetchall()
]

new_columns = {
    "user_category": "TEXT",
    "experience_level": "TEXT"
}

for column_name, column_type in new_columns.items():
    if column_name not in existing_columns:
        cursor.execute(
            f"ALTER TABLE users ADD COLUMN {column_name} {column_type}"
        )
        print(f"Added column: {column_name}")
    else:
        print(f"Column already exists: {column_name}")

connection.commit()
connection.close()

print("Database migration completed successfully!")
