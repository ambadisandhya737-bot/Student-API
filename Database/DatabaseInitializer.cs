using Microsoft.Data.SqlClient;

namespace StudentApplicationAPI.Database
{
    public sealed class DbConnectionProvider
    {
        public string ConnectionString { get; }

        public DbConnectionProvider(string connectionString)
        {
            ConnectionString = connectionString;
        }
    }

    public static class DatabaseInitializer
    {
        private static readonly string[] FallbackServers =
        [
            ".\\MSSQLSERVER01",
            ".\\SQLEXPRESS",
            "localhost",
            "(localdb)\\MSSQLLocalDB"
        ];

        public static DbConnectionProvider Initialize(IConfiguration configuration, ILogger logger)
        {
            var configured = configuration.GetConnectionString("DefaultConnection")
                ?? "data source=LAPTOP-86CD2SBO;initial catalog=StudentDB;integrated security=sspi;TrustServerCertificate=True";

            var baseBuilder = new SqlConnectionStringBuilder(configured);
            var databaseName = string.IsNullOrWhiteSpace(baseBuilder.InitialCatalog)
                ? "StudentDB"
                : baseBuilder.InitialCatalog;

            var candidates = BuildCandidateServers(baseBuilder.DataSource);

            foreach (var server in candidates)
            {
                var targetBuilder = new SqlConnectionStringBuilder(configured)
                {
                    DataSource = server,
                    InitialCatalog = databaseName
                };

                var probeMasterBuilder = new SqlConnectionStringBuilder(targetBuilder.ConnectionString)
                {
                    InitialCatalog = "master",
                    ConnectTimeout = 3
                };

                try
                {
                    EnsureDatabaseExists(probeMasterBuilder.ConnectionString, databaseName);
                    EnsureTableAndSeedData(targetBuilder.ConnectionString);

                    logger.LogInformation(
                        "Database initialized successfully on server '{Server}' (database: '{Database}').",
                        server,
                        databaseName);

                    return new DbConnectionProvider(targetBuilder.ConnectionString);
                }
                catch (SqlException ex)
                {
                    logger.LogWarning(
                        "Could not initialize SQL Server instance '{Server}': {Message}",
                        server,
                        ex.Message);
                }
                catch (Exception ex)
                {
                    logger.LogWarning(
                        "Unexpected error connecting to SQL Server instance '{Server}': {Message}",
                        server,
                        ex.Message);
                }
            }

            logger.LogError(
                "No reachable SQL Server instance found. Falling back to configured connection string for '{Server}'. " +
                "Install SQL Server / LocalDB or update ConnectionStrings:DefaultConnection in appsettings.json.",
                baseBuilder.DataSource);

            return new DbConnectionProvider(configured);
        }

        private static List<string> BuildCandidateServers(string? configuredServer)
        {
            var list = new List<string>();
            if (!string.IsNullOrWhiteSpace(configuredServer))
            {
                list.Add(configuredServer);
            }

            foreach (var fallback in FallbackServers)
            {
                if (!list.Contains(fallback, StringComparer.OrdinalIgnoreCase))
                {
                    list.Add(fallback);
                }
            }

            return list;
        }

        private static void EnsureDatabaseExists(string masterConnectionString, string databaseName)
        {
            var escapedIdentifier = databaseName.Replace("]", "]]", StringComparison.Ordinal);
            using var cn = new SqlConnection(masterConnectionString);
            cn.Open();

            using var cmd = new SqlCommand(
                $"""
                IF DB_ID(@DbName) IS NULL
                BEGIN
                    CREATE DATABASE [{escapedIdentifier}];
                END
                """, cn);
            cmd.Parameters.AddWithValue("@DbName", databaseName);
            cmd.ExecuteNonQuery();
        }

        private static void EnsureTableAndSeedData(string targetConnectionString)
        {
            using var cn = new SqlConnection(targetConnectionString);
            cn.Open();

            const string createTableSql = """
                IF OBJECT_ID('dbo.Student', 'U') IS NULL
                BEGIN
                    CREATE TABLE dbo.Student (
                        Sid INT PRIMARY KEY CHECK (Sid > 0),
                        Sname VARCHAR(50) NOT NULL CHECK (LEN(LTRIM(RTRIM(Sname))) > 0 AND Sname NOT LIKE '%[^A-Za-z]%'),
                        Course VARCHAR(50) NOT NULL CHECK (Course IN ('Testing', 'SQL', 'Python', 'java', 'Dotnet')),
                        Fees INT NOT NULL CHECK (Fees > 0),
                        Mobile VARCHAR(15) NOT NULL CHECK (LEN(Mobile) = 10 AND Mobile NOT LIKE '%[^0-9]%')
                    );
                END
                """;

            using (var createCmd = new SqlCommand(createTableSql, cn))
            {
                createCmd.ExecuteNonQuery();
            }

            using var countCmd = new SqlCommand("SELECT COUNT(*) FROM dbo.Student;", cn);
            var existingCount = Convert.ToInt32(countCmd.ExecuteScalar());

            if (existingCount == 0)
            {
                const string seedSql = """
                    INSERT INTO dbo.Student (Sid, Sname, Course, Fees, Mobile)
                    VALUES
                        (1, 'jhansi', 'Dotnet', 33000, '7396154880'),
                        (2, 'rahul',  'java',   45000, '9234578231'),
                        (3, 'sanjay', 'SQL',    33000, '9876543210'),
                        (4, 'rajesh', 'python', 42000, '9123456780');
                    """;

                using var seedCmd = new SqlCommand(seedSql, cn);
                seedCmd.ExecuteNonQuery();
            }
        }
    }
}
