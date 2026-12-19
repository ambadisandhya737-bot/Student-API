-- Create database if it does not exist
IF DB_ID('studentdb1') IS NULL
BEGIN
    CREATE DATABASE studentdb1;
END
GO

USE studentdb1;
GO

-- Create student table matching studentdb1.dbo.student and StudentIModelss
IF OBJECT_ID('dbo.student', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.student (
        Sid INT PRIMARY KEY CHECK (Sid > 0),
        Sname VARCHAR(50) NOT NULL CHECK (LEN(LTRIM(RTRIM(Sname))) > 0 AND Sname NOT LIKE '%[^A-Za-z]%'),
        Course VARCHAR(50) NOT NULL CHECK (Course IN ('Testing', 'SQL', 'Python', 'java', 'Dotnet')),
        Fees INT NOT NULL CHECK (Fees > 0),
        Mobile VARCHAR(15) NOT NULL CHECK (LEN(Mobile) = 10 AND Mobile NOT LIKE '%[^0-9]%')
    );
END
GO

-- Seed sample records if the table is empty
IF NOT EXISTS (SELECT 1 FROM dbo.student)
BEGIN
    INSERT INTO dbo.student (Sid, Sname, Course, Fees, Mobile)
    VALUES
        (1, 'jhansi', 'Dotnet', 33000, '7396154880'),
        (2, 'rahul',  'java',   45000, '9234578231'),
        (3, 'sanjay', 'SQL',    33000, '9876543210'),
        (4, 'rajesh', 'python', 42000, '9123456780');
END
GO
