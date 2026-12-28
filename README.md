# StudentApplicationAPI

ASP.NET Core Web API (`net8.0`) + **StudentHub** web dashboard backed by SQL Server.

## Quick Start (Any Branch / Any Machine)

1. Clone or switch to your branch.
2. Run the project:
   ```powershell
   dotnet run --launch-profile http
   ```
3. Open:
   - **Frontend Dashboard:** http://localhost:5214/
   - **Swagger UI:** http://localhost:5214/swagger

## Automatic Database Setup

You do **not** need to manually create the database or run SQL scripts when pulling a new branch:

- On startup, `Database/DatabaseInitializer.cs`:
  1. Tries `ConnectionStrings:DefaultConnection` from `appsettings.json`.
  2. If that server is unreachable on your machine, automatically falls back to local SQL Server instances in order: `.\MSSQLSERVER01`, `.\SQLEXPRESS`, `localhost`, `(localdb)\MSSQLLocalDB`.
  3. Automatically creates the `studentdb1` database and `dbo.student` table (with CHECK constraints) if they do not exist.
  4. Seeds 4 sample rows if the table is empty.
- For manual SQL setup or reference, see [`Database/schema.sql`](Database/schema.sql) (not ignored in `.gitignore`).

### Optional: Custom SQL Server Instance

To target a specific SQL Server instance without editing tracked files, set the environment variable:

```powershell
$env:ConnectionStrings__DefaultConnection = "data source=YOUR_SERVER;initial catalog=studentdb1;integrated security=sspi;TrustServerCertificate=true"
```

Or edit `ConnectionStrings:DefaultConnection` in `appsettings.json`.

## API Endpoints (`/api/StudentM`)

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/StudentM` | Get all students |
| `GET` | `/api/StudentM/{Sid}` | Get student by ID |
| `POST` | `/api/StudentM?Sid=&Sname=&Course=&Fees=&Mobile=` | Insert student |
| `PUT` | `/api/StudentM?Sid=&Sname=&Course=&Fees=&Mobile=` | Update full student record |
| `PATCH` | `/api/StudentM?Sid=&Course=&Fees=` | Update course & fees |
| `DELETE` | `/api/StudentM/{Sid}` | Delete student by ID |

### Table Validation Rules (`dbo.student`)
- `Sid`: positive integer (`> 0`)
- `Sname`: letters only (`A–Z`), no spaces
- `Course`: `Dotnet`, `java`, `SQL`, `Python`, or `Testing`
- `Fees`: positive integer (`> 0`)
- `Mobile`: exactly 10 digits
